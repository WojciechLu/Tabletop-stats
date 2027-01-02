using Microsoft.Extensions.Hosting;
using TabletopStats.RabbitMqConnector;

public class RabbitMqHostedService : IHostedService
{
    private readonly IRabbitMqConnector _connector;
    private readonly IEnumerable<IRabbitMqTopology> _topologies;

    public RabbitMqHostedService(
        IRabbitMqConnector connector,
        IEnumerable<IRabbitMqTopology> topologies)
    {
        _connector = connector;
        _topologies = topologies;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        var connection = await _connector.ConnectAsync();

        var management = connection.Management();

        foreach (var topology in _topologies)
        {
            await topology.DeclareAsync(management);
        }
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        return Task.CompletedTask;
    }
}