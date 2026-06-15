namespace NotificationService.Services;

public class MockEmailService : IEmailService
{
    public async Task SendEmailAsync(string to, string subject, string body)
    {
        // Mock implementation - in production, use MailKit or similar
        await Task.CompletedTask;
        Console.WriteLine($"[MOCK EMAIL] To: {to}, Subject: {subject}");
    }
}
