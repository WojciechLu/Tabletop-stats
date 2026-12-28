using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.Campaigns.Queries.GetCampaigns;

public class GetCampaignsHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetCampaignsQuery, BaseResponse<IEnumerable<NameDto>>>
{
    public async ValueTask<BaseResponse<IEnumerable<NameDto>>> Handle(GetCampaignsQuery request, CancellationToken cancellationToken)
    {
        var campaigns = await unitOfWork.Campaigns.GetAllAsync();
        return new BaseResponse<IEnumerable<NameDto>>
        {
            success = true,
            Data = campaigns.Select(x => new NameDto
            {
                Id = x.Id,
                Name = x.Name
            }),
            Message = null,
            Errors = null
        };
    }
}