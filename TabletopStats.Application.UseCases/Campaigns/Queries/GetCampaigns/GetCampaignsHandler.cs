using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.Campaigns.Queries.GetCampaigns;

public class GetCampaignsHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetCampaignsQuery, BaseResponse<IEnumerable<CampaignDto>>>
{
    public async ValueTask<BaseResponse<IEnumerable<CampaignDto>>> Handle(GetCampaignsQuery request, CancellationToken cancellationToken)
    {
        var campaigns = await unitOfWork.Campaigns.GetAllAsync();
        return new BaseResponse<IEnumerable<CampaignDto>>
        {
            success = true,
            Data = campaigns.Select(x => new CampaignDto
            {
                Id = x.Id,
                Name = x.Name
            }),
            Message = null,
            Errors = null
        };
    }
}