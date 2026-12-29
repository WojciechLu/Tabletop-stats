namespace TabletopStats.Application.Dto;

public class ModuleDto
{
    public Guid Id { get; set; }
    public string Name { get; set; }
}

public class CampaignDto : ModuleDto
{
    
}

public class AdventureDto: ModuleDto
{
    public Guid? CampaignId { get; set; }
}