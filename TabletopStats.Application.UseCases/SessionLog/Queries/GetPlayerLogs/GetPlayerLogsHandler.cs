using MapsterMapper;
using Mediator;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Application.UseCases.Commons.Bases;

namespace TabletopStats.Application.UseCases.SessionLog.Queries.GetPlayerLogs;

public class GetPlayerLogsHandler(IUnitOfWork unitOfWork, IMapper mapper) : IRequestHandler<GetPlayerLogsQuery, BaseResponse<IEnumerable<SessionLogDto>>>
{
    public async ValueTask<BaseResponse<IEnumerable<SessionLogDto>>> Handle(GetPlayerLogsQuery request, CancellationToken cancellationToken)
    {
        var sessions = await unitOfWork.SessionLogs.GetPlayerLogsAsync(request.PlayerId, request.PageNumber, request.PageSize);
        var sessionDtos = mapper.Map<IEnumerable<SessionLogDto>>(sessions);
        var sessionDts = sessionDtos.Select(x => x with
        {
            Duration = x.EndTime - x.StartTime
        }).ToList().AsReadOnly();
        
        return new BaseResponse<IEnumerable<SessionLogDto>>
        {
            succcess = true,
            Data = sessionDts
        };
    }
}