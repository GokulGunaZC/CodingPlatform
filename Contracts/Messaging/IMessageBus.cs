namespace Contracts.Messaging;

public interface IMessageBus
{
    Task PublishAsync<T>(T message, string routingKey, CancellationToken cancellationToken = default) where T : class;
    Task SubscribeAsync<T>(string routingKey, Func<T, Task> handler, CancellationToken cancellationToken = default) where T : class;
    void Dispose();
}
