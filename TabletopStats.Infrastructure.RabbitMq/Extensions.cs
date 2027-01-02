using Microsoft.Extensions.DependencyInjection;
using TabletopStats.Domain.Settings;
using TabletopStats.RabbitMqConnector.CreateSessionPublisher;

namespace TabletopStats.RabbitMqConnector;

public static class Extensions
{
    public static IServiceCollection AddRabbitMq(this IServiceCollection services)
    {
        services.AddSingleton<IRabbitMqConnector, RabbitMqConnector>();
        services.AddSingleton<RabbitMqInitializer>();
        services.AddHostedService<RabbitMqHostedService>();
        services.AddSessionLogPublisher();
        return services;
    }
}