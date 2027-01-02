using RabbitMQ.AMQP.Client;

namespace TabletopStats.RabbitMqConnector;

public interface IRabbitMqPublisher
{
    public Task PublishAsync(string body);
}