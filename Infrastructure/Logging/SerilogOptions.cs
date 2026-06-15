namespace Infrastructure.Logging;

public class SerilogOptions
{
    public const string SectionName = "Serilog";
    public string MinimumLevel { get; set; } = "Information";
    public string OutputTemplate { get; set; } = "[{Timestamp:yyyy-MM-dd HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}";
}
