using Mediator;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using TabletopStats.Application.UseCases.Commons.Bases;
using TabletopStats.Application.UseCases.Persons.Commands.CreatePlayer;

namespace TabletopStats.UI.Net.Controllers;

public class AdminController
{
    
    private readonly IMediator _mediator;

    public AdminController(IMediator mediator)
    {
        _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
    }
}