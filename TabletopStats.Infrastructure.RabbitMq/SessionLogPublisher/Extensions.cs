using Microsoft.Extensions.DependencyInjection;

namespace TabletopStats.RabbitMqConnector.CreateSessionPublisher;

public static class Extensions
{
    
    public static IServiceCollection AddSessionLogPublisher(this IServiceCollection services)
    {
        services.AddScoped<IRabbitMqPublisher, SessionLogPublisher>();
        return services;
    }
}