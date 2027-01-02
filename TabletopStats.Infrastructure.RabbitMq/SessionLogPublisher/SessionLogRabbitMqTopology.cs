using RabbitMQ.AMQP.Client;

namespace TabletopStats.RabbitMqConnector.CreateSessionPublisher;

public class SessionLogRabbitMqTopology: IRabbitMqTopology
{
    public async Task DeclareAsync(IManagement management)
    {
        await management.Queue("sessionLog")
            .Type(QueueType.QUORUM)
            .DeclareAsync();
    }
}