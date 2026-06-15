namespace ProblemService.Models;

public class TestCase
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string ProblemId { get; set; } = string.Empty;
    public string Input { get; set; } = string.Empty;
    public string Output { get; set; } = string.Empty;
    public bool IsHidden { get; set; } = false;
}
