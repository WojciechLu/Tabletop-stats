using TabletopStats.Domain.Entities;
using TabletopStats.Domain.Models;

namespace TabletopStats.Application.Interface.Persistence;

public interface ISessionLogRepository: IGenericRepository<SessionLog>
{
    public Task<SessionTable> GetPlayerLogsAsync(Guid requestPlayerId, int pageNumber, int pageSize);
    public Task<SessionTable> GetGameMasterLogsAsync(Guid requestPlayerId, int pageNumber, int pageSize);
}