using RabbitMQ.AMQP.Client;

namespace TabletopStats.RabbitMqConnector;

public class RabbitMqInitializer
{
    private readonly IRabbitMqConnector _connector;

    public RabbitMqInitializer(IRabbitMqConnector connector)
    {
        _connector = connector;
    }

    public async Task InitializeAsync()
    {
        var connection = await _connector.ConnectAsync();

        var management = connection.Management();

        await management.Queue("orders")
            .Type(QueueType.QUORUM)
            .DeclareAsync();

        // await management.Queue("payments")
        //     .Type(QueueType.QUORUM)
        //     .DeclareAsync();
        //
        // await management.Queue("emails")
        //     .Type(QueueType.QUORUM)
        //     .DeclareAsync();
    }
}