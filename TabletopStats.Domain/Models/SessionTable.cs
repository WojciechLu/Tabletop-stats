using TabletopStats.Domain.Entities;

namespace TabletopStats.Domain.Models;

public class SessionTable
{
    public List<SessionLog> SessionLogs { get; set; }
    public int TotalCount { get; set; }
}