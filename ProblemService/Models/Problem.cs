public class Problem
{
    public string Id { get; set; } = Guid.NewGuid().ToString();

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string InputFormat { get; set; } = string.Empty;

    public string OutputFormat { get; set; } = string.Empty;

    public string SampleInput { get; set; } = string.Empty;

    public string SampleOutput { get; set; } = string.Empty;

    public string Constraints { get; set; } = string.Empty;

    public Contracts.Enums.DifficultyLevel Difficulty { get; set; }

    public int TimeLimit { get; set; } = 1000;

    public int MemoryLimit { get; set; } = 256;

    public List<string> Tags { get; set; } = new();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
