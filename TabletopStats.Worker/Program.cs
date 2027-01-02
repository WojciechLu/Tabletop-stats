using System.Text.Json;
using RabbitMQ.AMQP.Client;
using RabbitMQ.AMQP.Client.Impl;
using TabletopStats.Contracts;
using TabletopStats.Domain;
using TabletopStats.Domain.Settings;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddDomain(builder.Configuration);


var rabbitMqSettings =  builder.Configuration.GetSection("RabbitMQSettings").Get<RabbitMqSettings>();
string brokerUri = $"amqp://{rabbitMqSettings.Username}:{rabbitMqSettings.Password}@{rabbitMqSettings.Host}:{rabbitMqSettings.Port}/%2f";

ConnectionSettings settings = ConnectionSettingsBuilder.Create()
    .Uri(new Uri(brokerUri))
    .ContainerId("tutorial-send")
    .Build();

IEnvironment environment = AmqpEnvironment.Create(settings);
IConnection connection = await environment.CreateConnectionAsync();

IManagement management = connection.Management();
IQueueSpecification queueSpec = management.Queue("hello").Type(QueueType.QUORUM);
await queueSpec.DeclareAsync();

IConsumer consumer = await connection.ConsumerBuilder()
    .Queue("hello")
    .MessageHandler((ctx, message) =>
    {
        var sessionLogged = JsonSerializer.Deserialize<SessionLogged>(message.BodyAsString());

        Console.WriteLine($"[EventId]: {sessionLogged.EventId}");
        Console.WriteLine($"[SessionId]: {sessionLogged.SessionId}");
        Console.WriteLine($"[SessionName]: {sessionLogged.SessionName}");
        Console.WriteLine($"[RpgSystemCode]: {sessionLogged.RpgSystemCode}");
        Console.WriteLine($"[GameMasterId]: {sessionLogged.GameMasterId}");
        Console.WriteLine($"[PlayerIds]: {string.Join(", ", sessionLogged.PlayerIds ?? Array.Empty<Guid>())}");
        Console.WriteLine($"[StartUtc]: {sessionLogged.StartUtc}");
        Console.WriteLine($"[EndUtc]: {sessionLogged.EndUtc}");
        Console.WriteLine($"[CampaignId]: {sessionLogged.CampaignId}");
        Console.WriteLine($"[AdventureId]: {sessionLogged.AdventureId}");
        Console.WriteLine($"[OccuredOnUtc]: {sessionLogged.OccuredOnUtc}");
        ctx.Accept();
        return Task.CompletedTask;
    })
    .BuildAndStartAsync();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
    {
        var forecast = Enumerable.Range(1, 5).Select(index =>
                new WeatherForecast
                (
                    DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
                    Random.Shared.Next(-20, 55),
                    summaries[Random.Shared.Next(summaries.Length)]
                ))
            .ToArray();
        return forecast;
    })
    .WithName("GetWeatherForecast");

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}