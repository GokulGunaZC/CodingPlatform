namespace Contracts.Dtos;

public record RegisterRequestDto(
    string Username,
    string Email,
    string Password
);

public record LoginRequestDto(
    string Email,
    string Password
);

public record AuthResponseDto(
    string Token,
    string Username,
    string Email,
    string UserId,
    string Role = "User"
);
