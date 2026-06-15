namespace Contracts.Dtos;

public record UserDto(
    string Id,
    string Username,
    string Email,
    string? FirstName,
    string? LastName,
    string? Bio,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public UserDto(string id, string username, string email, DateTime createdAt, DateTime updatedAt)
        : this(id, username, email, null, null, null, createdAt, updatedAt)
    {
    }
}

public record UpdateUserProfileDto(
    string? FirstName,
    string? LastName,
    string? Bio
);
