using MapsterMapper;
using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.SessionLog.Queries.GetGameMasterLogs;

public class GetGameMasterLogsHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<GetGameMasterLogsQuery, BaseResponse<SessionSearchResult>>
{
    public async ValueTask<BaseResponse<SessionSearchResult>> Handle(GetGameMasterLogsQuery request,
        CancellationToken cancellationToken)
    {
        var sessions = await unitOfWork.SessionLogs.GetGameMasterLogsAsync(request.GameMasterId, request.PageNumber, request.PageSize);
        var sessionDtos = mapper.Map<IEnumerable<SessionLogDto>>(sessions.SessionLogs);
        
        return new BaseResponse<SessionSearchResult>
        {
            success = true,
            Data = new SessionSearchResult()
            {
                SessionLogs = sessionDtos.ToList(),
                TotalCount = sessions.TotalCount
            }
        };
    }
}