using System.Text;
using RabbitMQ.AMQP.Client;
using RabbitMQ.AMQP.Client.Impl;

namespace TabletopStats.RabbitMqConnector.CreateSessionPublisher;

public class SessionLogPublisher(IRabbitMqConnector rabbitMqConnector): IRabbitMqPublisher
{
    public async Task PublishAsync(string body)
    {
        var connection = await rabbitMqConnector.ConnectAsync();
        var publisher = await connection.PublisherBuilder().Queue("hello").BuildAsync();
        try
        {
            var message = new AmqpMessage(Encoding.UTF8.GetBytes(body));
            var pr = await publisher.PublishAsync(message);
            if (pr.Outcome.State != OutcomeState.Accepted)
            {
                Console.Error.WriteLine($"Unexpected publish outcome: {pr.Outcome.State}");
                Environment.ExitCode = 1;
            }

            Console.WriteLine($" [x] Sent {body}");
        }
        finally
        {
            await publisher.CloseAsync();
        }
    }
}