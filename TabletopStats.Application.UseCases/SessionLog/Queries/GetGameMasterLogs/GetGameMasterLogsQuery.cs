using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.SessionLog.Queries.GetGameMasterLogs;

public class GetGameMasterLogsQuery: IRequest<BaseResponse<SessionSearchResult>>
{
    public Guid GameMasterId { get; set; }
    public int PageSize { get; set; }
    public int PageNumber { get; set; }
}