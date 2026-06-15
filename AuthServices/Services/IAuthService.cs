using Contracts.Dtos;

namespace AuthServices.Services;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request);
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request);
    Task<AuthResponseDto> RefreshTokenAsync(string refreshToken);
    Task<UserDto?> GetUserByIdAsync(string userId);
    Task<bool> UserExistsAsync(string email);
    Task<bool> MakeAdminAsync(string email);
}
