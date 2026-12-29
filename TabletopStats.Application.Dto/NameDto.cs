namespace TabletopStats.Application.Dto;

public class NameDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public Guid? CampaignId { get; set; }
}