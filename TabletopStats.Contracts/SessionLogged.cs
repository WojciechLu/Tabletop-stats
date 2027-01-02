namespace TabletopStats.Contracts;

public class SessionLogged
{
    public string EventId {get; set;}
    public Guid SessionId {get; set;}
    public string SessionName {get; set;}
    public string RpgSystemCode { get; set; }
    public Guid? GameMasterId {get; set;}
    public Guid[] PlayerIds {get; set;}
    public DateTime StartUtc {get; set;}
    public DateTime EndUtc {get; set;}
    public Guid? CampaignId {get; set;}
    public Guid? AdventureId {get; set;}
    public DateTimeOffset OccuredOnUtc {get; set;}
}