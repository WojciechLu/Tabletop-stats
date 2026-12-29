using Mediator;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using TabletopStats.Application.UseCases.Persons.Commands.CreatePlayer;
using Microsoft.AspNetCore.Mvc;
using TabletopStats.Application.UseCases.Persons.Queries;

namespace TabletopStats.UI.Net.Controllers;

[Route("api/account")]
[ApiController]
public class AccountController: ControllerBase
{
    private readonly IMediator _mediator;

    public AccountController(IMediator mediator)
    {
        _mediator = mediator;
    }
    
    [HttpPost("AddPlayer")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AddPlayer([FromBody]CreatePlayerCommand command)
    {
        if (command is null) return BadRequest();
        
        var response = await _mediator.Send(command);
        
        if (response.success)
        {
            return Ok(response);
        }

        return BadRequest(response);
    }
    
    [HttpGet]
    public async Task<IActionResult> GetPlayers()
    {
        var query = new GetAllAccountsQuery();
        var response = await _mediator.Send(query);
        
        if (response.success)
        {
            return Ok(response);
        }

        return BadRequest(response);
    }
}