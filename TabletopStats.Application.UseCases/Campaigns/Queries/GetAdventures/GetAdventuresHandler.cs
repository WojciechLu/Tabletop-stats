
using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.Campaigns.Queries.GetAdventuresQuery;

public class GetAdventuresHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetAdventuresQuery, BaseResponse<IEnumerable<NameDto>>>
{
    public async ValueTask<BaseResponse<IEnumerable<NameDto>>> Handle(GetAdventuresQuery request, CancellationToken cancellationToken)
    {
        var adventures = await unitOfWork.Adventures.GetAllAsync();
        return new BaseResponse<IEnumerable<NameDto>>
        {
            success = true,
            Data = adventures.Select(x => new NameDto
            {
                Id = x.Id,
                Name = x.Name,
                CampaignId = x.Campaign?.Id
            }),
            Message = null,
            Errors = null
        };
    }
}