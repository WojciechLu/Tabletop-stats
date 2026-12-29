using FluentValidation;
using Mapster;
using Mediator;
using Microsoft.Extensions.DependencyInjection;
using TabletopStats.Application.UseCases.Commons.Mappings;
using TabletopStats.Application.UseCases.Commons.Time;
using TabletopStats.Application.UseCases.SessionLog.Commands.CreateSessionLog;

namespace TabletopStats.Application.UseCases;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediator(options =>
        {
            options.ServiceLifetime = ServiceLifetime.Scoped;
        });

        var config = new TypeAdapterConfig();
        MapsterConfig.Configure(config);
        services.AddSingleton(config);
        services.AddMapster();

        services.AddScoped<IValidator<CreateSessionLogCommand>, CreateSessionLogValidator>();

        services.AddSingleton<UtcTimeProvider>();
        services.AddSingleton<TimeProvider>(sp => sp.GetRequiredService<UtcTimeProvider>());

        return services;

    }
}
