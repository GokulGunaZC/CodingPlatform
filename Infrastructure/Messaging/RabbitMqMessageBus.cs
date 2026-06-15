using System.Text;
using System.Text.Json;
using Contracts.Constants;
using Contracts.Messaging;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace Infrastructure.Messaging;

public class RabbitMqMessageBus : IMessageBus, IDisposable
{
    private readonly RabbitMqOptions _opts;
    private readonly ILogger<RabbitMqMessageBus> _logger;
    private IConnection? _connection;
    private IModel? _channel;
    private readonly object _connectLock = new();

    public RabbitMqMessageBus(IOptions<RabbitMqOptions> options, ILogger<RabbitMqMessageBus> logger)
    {
        _opts = options.Value;
        _logger = logger;
        // Connection is deferred to first use — service starts even if RabbitMQ is down.
    }

    private IModel? GetChannel()
    {
        if (_channel is { IsOpen: true })
            return _channel;

        lock (_connectLock)
        {
            if (_channel is { IsOpen: true })
                return _channel;

            try
            {
                var factory = new ConnectionFactory
                {
                    HostName = _opts.HostName,
                    Port = _opts.Port,
                    UserName = _opts.UserName,
                    Password = _opts.Password,
                    VirtualHost = _opts.VirtualHost,
                    RequestedConnectionTimeout = TimeSpan.FromSeconds(5)
                };

                _connection = factory.CreateConnection();
                _channel = _connection.CreateModel();
                _channel.ExchangeDeclare(
                    exchange: RabbitMQConstants.ExchangeName,
                    type: RabbitMQConstants.ExchangeType,
                    durable: true);

                _logger.LogInformation("RabbitMQ connected to {Host}:{Port}", _opts.HostName, _opts.Port);
                return _channel;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "RabbitMQ unavailable ({Host}:{Port}) — messaging disabled", _opts.HostName, _opts.Port);
                return null;
            }
        }
    }

    public async Task PublishAsync<T>(T message, string routingKey, CancellationToken cancellationToken = default) where T : class
    {
        var channel = GetChannel();
        if (channel == null)
        {
            _logger.LogWarning("Skipping publish [{Key}] — RabbitMQ unavailable", routingKey);
            return;
        }

        var body = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(message));
        channel.BasicPublish(
            exchange: RabbitMQConstants.ExchangeName,
            routingKey: routingKey,
            basicProperties: null,
            body: body);

        await Task.CompletedTask;
    }

    public async Task SubscribeAsync<T>(string routingKey, Func<T, Task> handler, CancellationToken cancellationToken = default) where T : class
    {
        var channel = GetChannel();
        if (channel == null)
        {
            _logger.LogWarning("Skipping subscribe [{Key}] — RabbitMQ unavailable", routingKey);
            return;
        }

        var queueName = channel.QueueDeclare().QueueName;
        channel.QueueBind(queue: queueName, exchange: RabbitMQConstants.ExchangeName, routingKey: routingKey);

        var consumer = new EventingBasicConsumer(channel);
        consumer.Received += async (model, ea) =>
        {
            var body = ea.Body.ToArray();
            var deserialized = JsonSerializer.Deserialize<T>(Encoding.UTF8.GetString(body));
            if (deserialized != null)
                await handler(deserialized);
            channel.BasicAck(ea.DeliveryTag, false);
        };

        channel.BasicConsume(queue: queueName, autoAck: false, consumer: consumer);
        await Task.CompletedTask;
    }

    public void Dispose()
    {
        _channel?.Close();
        _connection?.Close();
    }
}
