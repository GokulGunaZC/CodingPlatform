namespace Contracts.Constants;

public static class CacheKeys
{
    public static string UserProfile(string userId) => $"user:profile:{userId}";
    public static string ContestLeaderboard(string contestId) => $"contest:leaderboard:{contestId}";
    public static string ProblemDetails(string problemId) => $"problem:details:{problemId}";
    public static string UserSubmissions(string userId, string contestId) => $"user:submissions:{userId}:{contestId}";
}
