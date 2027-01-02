using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TabletopStats.Domain.Settings;

namespace TabletopStats.Domain;

public static class Extensions
{
    public static IServiceCollection AddDomain(this IServiceCollection services,
        ConfigurationManager builderConfiguration)
    {
        services.Configure<RabbitMqSettings>(
            builderConfiguration.GetSection("RabbitMqSettings"));
        return services;
    }
}
