using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.Persons.Queries;

public class GetAllAccountsQuery: IRequest<BaseResponse<IEnumerable<PersonDto>>>
{
    
}