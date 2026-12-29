namespace TabletopStats.Application.Dto;

public class SessionSearchResult
{
    public List<SessionLogDto> SessionLogs { get; set; }
    public int TotalCount { get; set; }
}