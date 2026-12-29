using Microsoft.EntityFrameworkCore;
using TabletopStats.Application.Interface.Persistence;
using TabletopStats.Domain;
using TabletopStats.Domain.Entities;

namespace TabletopStats.Infrastructure.Repositories;

public class AdventureRepository(RpgContext context): IAdventureRepository
{
    public async Task InsertAsync(Adventure entity)
    {
        await context.Adventures.AddAsync(entity);
        await context.SaveChangesAsync();
    }

    public Task UpdateAsync(Adventure entity)
    {
        throw new NotImplementedException();
    }

    public Task<bool> DeleteAsync(Guid id)
    {
        throw new NotImplementedException();
    }

    public async Task<Adventure?> GetAsync(Guid id)
    {
        return await context.Adventures.Include(x => x.Campaign).FirstOrDefaultAsync(x => x.Id == id);
    }

    public async Task<IEnumerable<Adventure>> GetAllAsync()
    {
        return await context.Adventures.Include(x => x.Campaign)
            .ThenInclude(y => y.GameMaster)
            .Where(x => x.Campaign.GameMaster != null && x.Campaign.GameMaster.Id == HardcodedUser.DefaultUser)
            .ToListAsync();
    }
}