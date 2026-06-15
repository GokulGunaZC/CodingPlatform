using Contracts.Dtos;

namespace DefaultUserService.Services;

public interface IUserService
{
    Task<UserDto?> GetUserProfileAsync(string userId);
    Task<UserDto> UpdateUserProfileAsync(string userId, UpdateUserProfileDto request);
    Task CreateUserProfileAsync(string userId, string username, string email);
}
