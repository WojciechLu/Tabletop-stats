using Microsoft.EntityFrameworkCore;
using TabletopStats.Application.UseCases;
using TabletopStats.Application.UseCases.Commons.Time;
using TabletopStats.Infrastructure;
using TabletopStats.UI.Net;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<RpgContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("RpgContext"));
});

builder.Services.AddInjectionInfrastructure();
builder.Services.AddApplication();

// Single time provider instance shared by the whole backend.
builder.Services.AddSingleton<UtcTimeProvider>();
builder.Services.AddSingleton<TimeProvider>(provider =>
    provider.GetRequiredService<UtcTimeProvider>());

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddCors(options => options.AddPolicy(
    "AllowAll",
    p => p.AllowAnyOrigin()
        .AllowAnyMethod()
        .AllowAnyHeader()));

var app = builder.Build();

app.MapControllers();
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.UseCors("AllowAll");
app.UseCors(cors => cors.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
app.UseHttpsRedirection();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", (UtcTimeProvider timeProvider) =>
    {
        var forecast = Enumerable.Range(1, 5).Select(index =>
                new WeatherForecast
                (
                    timeProvider.TodayUtc().AddDays(index),
                    Random.Shared.Next(-20, 55),
                    summaries[Random.Shared.Next(summaries.Length)]
                ))
            .ToArray();
        return forecast;
    })
    .WithName("GetWeatherForecast");

app.Run();

namespace TabletopStats.UI.Net
{
    record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
    {
        public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
    }
}