using Amqp;
using Microsoft.Extensions.Options;
using RabbitMQ.AMQP.Client;
using RabbitMQ.AMQP.Client.Impl;
using TabletopStats.Domain.Settings;
using IConnection = RabbitMQ.AMQP.Client.IConnection;

namespace TabletopStats.RabbitMqConnector;

public interface IRabbitMqConnector
{
    Task<IConnection> ConnectAsync();
}

internal sealed class RabbitMqConnector :
    IRabbitMqConnector,
    IAsyncDisposable
{
    private readonly RabbitMqSettings _settings;
    private readonly SemaphoreSlim _lock = new(1, 1);

    private IEnvironment? _environment;
    private IConnection? _connection;

    public RabbitMqConnector(
        IOptions<RabbitMqSettings> options)
    {
        _settings = options.Value;
    }

    public async Task<IConnection> ConnectAsync()
    {
        if (_connection is not null)
            return _connection;

        await _lock.WaitAsync();

        try
        {
            if (_connection is not null)
                return _connection;

            var brokerUri =
                $"amqp://{_settings.Username}:{_settings.Password}" +
                $"@{_settings.Host}:{_settings.Port}/%2f";

            var settings = ConnectionSettingsBuilder.Create()
                .Uri(new Uri(brokerUri))
                .ContainerId("my-modular-monolith")
                .Build();

            _environment = AmqpEnvironment.Create(settings);

            _connection =
                await _environment.CreateConnectionAsync();

            return _connection;
        }
        finally
        {
            _lock.Release();
        }
    }

    public async ValueTask DisposeAsync()
    {
        await _lock.WaitAsync();

        try
        {
            if (_connection is not null)
            {
                await _connection.CloseAsync();
                _connection = null;
            }

            if (_environment is not null)
            {
                await _environment.CloseAsync();
                _environment = null;
            }
        }
        finally
        {
            _lock.Release();
            _lock.Dispose();
        }
    }
}