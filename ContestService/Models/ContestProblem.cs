namespace ContestService.Models;

public class ContestProblem
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string ContestId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public int Order { get; set; }
}
