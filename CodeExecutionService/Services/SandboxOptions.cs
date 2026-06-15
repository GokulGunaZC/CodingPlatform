namespace CodeExecutionService.Services;

public class SandboxOptions
{
    public const string SectionName = "Sandbox";

    /// <summary>
    /// Docker daemon endpoint.
    /// Windows: npipe://./pipe/docker_engine
    /// Linux/Docker container: unix:///var/run/docker.sock
    /// </summary>
    public string DockerUri { get; set; } = "npipe://./pipe/docker_engine";

    /// <summary>
    /// Prefix used to locate sandbox images, e.g. "coding-platform" → coding-platform/sandbox-python:latest
    /// </summary>
    public string ImagePrefix { get; set; } = "coding-platform";
}
