namespace DefaultPlagiarismService.Services;

public class MockPlagiarismDetector : IPlagiarismDetector
{
    public async Task<PlagiarismDetectionResult> DetectPlagiarismAsync(string code, string problemId, string contestId)
    {
        // Mock implementation - in production, this would use ML.NET or a plagiarism detection algorithm
        await Task.Delay(50);

        // Simple heuristic: check for common patterns
        if (code.Contains("copy", StringComparison.OrdinalIgnoreCase) || 
            code.Contains("paste", StringComparison.OrdinalIgnoreCase))
        {
            return new PlagiarismDetectionResult(
                0.85,
                Guid.NewGuid().ToString(),
                "Detected suspicious patterns in code"
            );
        }

        // Random similarity for demo purposes
        var random = new Random();
        var similarity = random.NextDouble() * 0.3; // 0-30% similarity for most cases

        if (similarity > 0.7)
        {
            return new PlagiarismDetectionResult(
                similarity,
                Guid.NewGuid().ToString(),
                "High similarity detected with existing submission"
            );
        }

        return new PlagiarismDetectionResult(
            similarity,
            null,
            null
        );
    }
}
