namespace ContestService.Models;

public class ContestParticipant
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string ContestId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
}
