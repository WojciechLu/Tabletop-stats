using System.Text;
using System.Text.Json;
using FluentValidation;
using Mediator;
using Microsoft.Extensions.Options;
using RabbitMQ.AMQP.Client;
using RabbitMQ.AMQP.Client.Impl;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;
using TabletopStats.Application.UseCases.Commons.Time;
using TabletopStats.Contracts;
using TabletopStats.Domain.Settings;
using TabletopStats.RabbitMqConnector;
using TabletopStats.RabbitMqConnector.CreateSessionPublisher;
using IPublisher = RabbitMQ.AMQP.Client.IPublisher;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateSessionLog;

public class CreateSessionLogHandler(
    IUnitOfWork unitOfWork,
    IValidator<CreateSessionLogCommand> validator,
    UtcTimeProvider timeProvider,
    IRabbitMqPublisher publisher)
    : IRequestHandler<CreateSessionLogCommand, BaseResponse<bool>>
{
    public async ValueTask<BaseResponse<bool>> Handle(CreateSessionLogCommand request, CancellationToken cancellationToken)
    {
        var validationResult = await validator.ValidateAsync(request, cancellationToken);
        if (!validationResult.IsValid)
        {
            return Failure("Session log validation failed.", validationResult.Errors
                .Select(x => new BaseError
                {
                    PropertyMessage = x.PropertyName,
                    ErrorMessage = x.ErrorMessage
                })
                .ToList());
        }

        try
        {
            var startTimeUtc = timeProvider.ToUtc(request.StartTime);
            var endTimeUtc = timeProvider.ToUtc(request.EndTime);
            if (endTimeUtc <= startTimeUtc)
            {
                return Failure("EndTime must be greater than StartTime.");
            }

            var rpgSystem = await unitOfWork.RpgSystems.GetByCode(request.RpgSystem.Code);
            if (rpgSystem == null)
            {
                return Failure($"RPG system with code '{request.RpgSystem.Code}' was not found.");
            }

            Domain.Entities.Adventure? adventure = null;
            if (request.AdventureId.HasValue)
            {
                adventure = await unitOfWork.Adventures.GetAsync(request.AdventureId.Value);
                if (adventure == null)
                {
                    return Failure($"Adventure '{request.AdventureId}' was not found.");
                }

                if (request.CampaignId.HasValue
                    && (adventure.Campaign == null || adventure.Campaign.Id != request.CampaignId.Value))
                {
                    return Failure("Selected adventure does not belong to the selected campaign.");
                }
            }
            else if (request.CampaignId.HasValue)
            {
                return Failure("Adventure is required when a campaign is selected.");
            }

            var requestedPlayerIds = request.Players.Select(x => x.Id).Distinct().ToList();
            var players = await unitOfWork.Persons.GetList(requestedPlayerIds);
            if (players.Count != requestedPlayerIds.Count)
            {
                return Failure("One or more selected players do not exist.");
            }

            Domain.Entities.Person? gameMaster = null;
            if (request.GameMaster != null)
            {
                gameMaster = await unitOfWork.Persons.GetAsync(request.GameMaster.Id);
                if (gameMaster == null)
                {
                    return Failure("Selected game master does not exist.");
                }
            }

            var session = new Domain.Entities.SessionLog
            {
                SessionId = Guid.NewGuid(),
                SessionName = request.SessionName.Trim(),
                Description = request.Description ?? string.Empty,
                StartTime = startTimeUtc,
                EndTime = endTimeUtc,
                RpgSystem = rpgSystem,
                GameMaster = gameMaster,
                Players = players,
                Adventure = adventure
            };

            await unitOfWork.SessionLogs.InsertAsync(session);

            await publisher.PublishAsync(JsonSerializer.Serialize(new SessionLogged
            {
                EventId = "EventId",
                SessionId = session.SessionId,
                SessionName = session.SessionName,
                RpgSystemCode = session.RpgSystem.Code,
                GameMasterId = session.GameMaster?.Id,
                PlayerIds = session.Players.Select(x => x.Id).ToArray(),
                StartUtc = startTimeUtc,
                EndUtc = endTimeUtc,
                CampaignId = session.Adventure?.Campaign.Id,
                AdventureId = session.Adventure?.Id,
                OccuredOnUtc = timeProvider.GetUtcNow()
            }));
            
            return new BaseResponse<bool>
            {
                success = true,
                Data = true
            };
        }
        catch (Exception)
        {
            return new BaseResponse<bool>
            {
                success = false,
                Data = false,
                Message = "An unexpected error occurred while creating the session log.",
            };
        }
    }

    private static BaseResponse<bool> Failure(string message, List<BaseError>? errors = null)
    {
        return new BaseResponse<bool>
        {
            success = false,
            Data = false,
            Message = message,
            Errors = errors
        };
    }
}
