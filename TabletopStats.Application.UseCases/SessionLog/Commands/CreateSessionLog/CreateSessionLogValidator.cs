using FluentValidation;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateSessionLog;

public class CreateSessionLogValidator: AbstractValidator<CreateSessionLogCommand>
{
    public CreateSessionLogValidator()
    {
        RuleFor(x => x.SessionName)
            .Must(name => !string.IsNullOrWhiteSpace(name) && name.Trim().Length is >= 5 and <= 200)
            .WithMessage("Session name must be between 5 and 200 characters.");
        RuleFor(x => x.StartTime).NotNull().NotEmpty();
        RuleFor(x => x.EndTime).NotNull().NotEmpty();
        RuleFor(x => x.RpgSystem).NotNull();
        RuleFor(x => x.RpgSystem.Code)
            .NotEmpty().NotNull().MinimumLength(3)
            .When(x => x.RpgSystem != null);
        RuleFor(x => x.Players).NotNull().NotEmpty();
        RuleFor(x => x.Players)
            .Must(players => players == null || players.All(p => p != null && p.Id != Guid.Empty))
            .WithMessage("Each player must have a valid Id.")
            .When(x => x.Players != null);
        RuleFor(x => x.GameMaster)
            .Must(gameMaster => gameMaster == null || gameMaster.Id != Guid.Empty)
            .WithMessage("Game master must have a valid Id.");
        RuleFor(x => x.AdventureId)
            .NotNull()
            .When(x => x.CampaignId.HasValue)
            .WithMessage("Adventure is required when a Campaign is selected.");
    }
}
