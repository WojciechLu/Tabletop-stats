using Mediator;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;
using TabletopStats.Domain.Entities;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateAdventure;

public class CreateAdventureHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<CreateAdventureCommand, BaseResponse<bool>>
{
    public async ValueTask<BaseResponse<bool>> Handle(CreateAdventureCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var campaign = await unitOfWork.Campaigns.GetAsync(request.CampaignId);
            
            if (campaign == null)
            {
                throw new MissingFieldException("Campaign not found");
            }
            var adventure = new Adventure
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description ?? string.Empty,
                Sessions = [],
                Campaign = campaign
            };

            await unitOfWork.Adventures.InsertAsync(adventure);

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
                Message = ex.Message
            };
        }
    }
}