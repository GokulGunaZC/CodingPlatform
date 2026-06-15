namespace ProblemService.Models;

public class LanguageTemplate
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string ProblemId { get; set; } = string.Empty;
    public Contracts.Enums.ProgrammingLanguage Language { get; set; }
    public string TemplateCode { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
