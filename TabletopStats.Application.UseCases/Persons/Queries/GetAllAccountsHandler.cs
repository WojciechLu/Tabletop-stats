using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.Persons.Queries;

public class GetAllAccountsHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetAllAccountsQuery, BaseResponse<IEnumerable<PersonDto>>>
{
    public async ValueTask<BaseResponse<IEnumerable<PersonDto>>> Handle(GetAllAccountsQuery request, CancellationToken cancellationToken)
    {
        var list = await unitOfWork.Persons.GetAllAsync();
        return new BaseResponse<IEnumerable<PersonDto>>
        {
            success = true,
            Data = list.Select(x => new PersonDto()
            {
                Id = x.Id,
                Name = x.Name,
            })
        };
    }
}
