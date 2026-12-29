using FluentValidation;

namespace TabletopStats.Application.UseCases.SessionLog.Commands.CreateSessionLog;

public class CreateSessionLogValidator: AbstractValidator<CreateSessionLogCommand>
{
    public CreateSessionLogValidator()
    {
        RuleFor(x => x.SessionName).NotEmpty().NotNull().MinimumLength(5).MaximumLength(200);
        RuleFor(x => x.StartTime).NotNull().NotEmpty();
        RuleFor(x => x.EndTime).NotNull().NotEmpty();
        RuleFor(x => x.EndTime).GreaterThanOrEqualTo(x => x.StartTime);
        RuleFor(x => x.RpgSystem).NotNull();
        RuleFor(x => x.RpgSystem.Code)
            .NotEmpty().NotNull().MinimumLength(3)
            .When(x => x.RpgSystem != null);
        RuleFor(x => x.Players).NotNull().NotEmpty();
        RuleFor(x => x.Players)
            .Must(players => players == null || players.All(p => p != null && p.Id != Guid.Empty))
            .WithMessage("Each player must have a valid Id.")
            .When(x => x.Players != null);
        RuleFor(x => x.AdventureId)
            .NotNull()
            .When(x => x.CampaignId.HasValue)
            .WithMessage("Adventure is required when a Campaign is selected.");
    }
}
