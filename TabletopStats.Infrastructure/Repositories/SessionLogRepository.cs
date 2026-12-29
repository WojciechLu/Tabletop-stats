using Microsoft.EntityFrameworkCore;
using TabletopStats.Application.Dto;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Domain.Entities;
using TabletopStats.Domain.Models;

namespace TabletopStats.Infrastructure.Repositories;

public class SessionLogRepository(RpgContext context): ISessionLogRepository
{
    public async Task InsertAsync(SessionLog entity)
    {
        await context.AddAsync(entity);
        await context.SaveChangesAsync();
    }

    public Task UpdateAsync(SessionLog entity)
    {
        throw new NotImplementedException();
    }

    public Task<bool> DeleteAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public Task<SessionLog?> GetAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public Task<IEnumerable<SessionLog>> GetAllAsync()
    {
        throw new NotImplementedException();
    }
    public async Task<SessionTable> GetPlayerLogsAsync(Guid requestPlayerId, int pageNumber, int pageSize)
    {
        var allPlayerSessions = context.SessionLogs
            .AsNoTracking()
            .Include(x => x.Players)
            .Include(x => x.GameMaster)
            .Include(x => x.RpgSystem)
            .Include(x => x.Adventure)
            .ThenInclude(x => x!.Campaign)
            .Where(x => x.Players.Any(y => y.Id == requestPlayerId)
                        || (x.GameMaster != null && x.GameMaster.Id == requestPlayerId));
        var total = allPlayerSessions.Count();
        var sessionLogs = await allPlayerSessions
            .OrderBy(x => x.StartTime)
            .ThenBy(x => x.SessionId)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        return new SessionTable
        {
            SessionLogs = sessionLogs,
            TotalCount = total
        };
    }

    public async Task<SessionTable> GetGameMasterLogsAsync(Guid requestPlayerId, int pageNumber, int pageSize)
    {
        var queryable = context.SessionLogs
            .AsNoTracking()
            .Include(x => x.Players)
            .Include(x => x.GameMaster)
            .Include(x => x.RpgSystem)
            .Include(x => x.Adventure)
            .ThenInclude(x => x!.Campaign)
            .Where(x => x.GameMaster != null && x.GameMaster.Id == requestPlayerId);
        var total = queryable.Count();
        var sessionLogs = await queryable
            .OrderBy(x => x.StartTime)
            .ThenBy(x => x.SessionId)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        return new SessionTable
        {
            SessionLogs = sessionLogs,
            TotalCount = total
        };
    }
}