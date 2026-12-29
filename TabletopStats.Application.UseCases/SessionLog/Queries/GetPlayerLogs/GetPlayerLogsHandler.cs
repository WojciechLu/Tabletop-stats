using MapsterMapper;
using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.SessionLog.Queries.GetPlayerLogs;

public class GetPlayerLogsHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<GetPlayerLogsQuery, BaseResponse<SessionSearchResult>>
{
    public async ValueTask<BaseResponse<SessionSearchResult>> Handle(GetPlayerLogsQuery request, CancellationToken cancellationToken)
    {
        var sessions = await unitOfWork.SessionLogs.GetPlayerLogsAsync(request.PlayerId, request.PageNumber, request.PageSize);
        var sessionDtos = mapper.Map<IEnumerable<SessionLogDto>>(sessions.SessionLogs);
        var sessionDts = sessionDtos.Select(x => x with
        {
            Duration = x.EndTime - x.StartTime
        }).ToList().AsReadOnly();
        
        return new BaseResponse<SessionSearchResult>
        {
            success = true,
            Data = new SessionSearchResult()
            {
                SessionLogs = sessionDts.ToList(),
                TotalCount = sessions.TotalCount
            }
        };
    }
}