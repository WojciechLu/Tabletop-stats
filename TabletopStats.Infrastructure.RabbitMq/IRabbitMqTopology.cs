using RabbitMQ.AMQP.Client;

namespace TabletopStats.RabbitMqConnector;

public interface IRabbitMqTopology
{
    Task DeclareAsync(IManagement management);
}