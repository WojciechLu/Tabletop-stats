using FluentValidation;
using Mediator;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;
using TabletopStats.Application.UseCases.Commons.Time;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateSessionLog;

public class CreateSessionLogHandler(
    IUnitOfWork unitOfWork,
    IValidator<CreateSessionLogCommand> validator,
    UtcTimeProvider timeProvider)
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
            if (endTimeUtc < startTimeUtc)
            {
                return Failure("EndTime must be greater than or equal to StartTime.");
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
            if (players.Count == 0)
            {
                return Failure("At least one valid player is required.");
            }

            if (players.Count != requestedPlayerIds.Count)
            {
                return Failure("One or more selected players do not exist.");
            }

            var gameMaster = request.GameMaster?.Id != null && request.GameMaster.Id != Guid.Empty
                ? await unitOfWork.Persons.GetAsync(request.GameMaster.Id)
                : null;
            if (request.GameMaster != null && gameMaster == null)
            {
                return Failure("Selected game master does not exist.");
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
            return new BaseResponse<bool>
            {
                success = true,
                Data = true
            };
        }
        catch (Exception ex)
        {
            return new BaseResponse<bool>
            {
                success = false,
                Data = false,
                Message = ex.Message,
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
