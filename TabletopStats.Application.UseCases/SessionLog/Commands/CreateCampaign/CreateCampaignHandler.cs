using Mediator;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;
using TabletopStats.Domain;
using TabletopStats.Domain.Entities;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateCampaign;

public class CreateCampaignHandler(IUnitOfWork unitOfWork) 
    : IRequestHandler<CreateCampaignCommand, BaseResponse<bool>>
{
    public async ValueTask<BaseResponse<bool>> Handle(CreateCampaignCommand request, CancellationToken cancellationToken)
    {
        try
        {
            var hardcoded = await unitOfWork.Persons.GetAsync(HardcodedUser.DefaultUser);
            var campaign = new Campaign
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Description = request.Description ?? string.Empty,
                Adventures = new List<Adventure>(),
                GameMaster = hardcoded
            };

            await unitOfWork.Campaigns.InsertAsync(campaign);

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