using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;
using UserService.Data;
using UserService.Models;

namespace DefaultUserService.Services;

public class UserService : IUserService
{
    private readonly UserDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly ICacheService _cacheService;

    public UserService(
        UserDbContext context,
        IMessageBus messageBus,
        ICacheService cacheService)
    {
        _context = context;
        _messageBus = messageBus;
        _cacheService = cacheService;
    }

    public async Task<UserDto?> GetUserProfileAsync(string userId)
    {
        // Try cache first
        var cacheKey = CacheKeys.UserProfile(userId);
        var cached = await _cacheService.GetAsync<UserDto>(cacheKey);
        if (cached != null)
        {
            return cached;
        }

        var profile = await _context.UserProfiles.FirstOrDefaultAsync(u => u.UserId == userId);
        if (profile == null)
        {
            return null;
        }

        var userDto = MapToDto(profile);
        await _cacheService.SetAsync(cacheKey, userDto, TimeSpan.FromMinutes(30));
        return userDto;
    }

    public async Task<UserDto> UpdateUserProfileAsync(string userId, UpdateUserProfileDto request)
    {
        var profile = await _context.UserProfiles.FirstOrDefaultAsync(u => u.UserId == userId);
        if (profile == null)
        {
            throw new KeyNotFoundException("User profile not found");
        }

        if (request.FirstName != null)
            profile.FirstName = request.FirstName;
        if (request.LastName != null)
            profile.LastName = request.LastName;
        if (request.Bio != null)
            profile.Bio = request.Bio;

        profile.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Invalidate cache
        await _cacheService.RemoveAsync(CacheKeys.UserProfile(userId));

        // Publish event
        var eventMessage = new UserProfileUpdatedEvent(userId, profile.Username, profile.UpdatedAt);
        await _messageBus.PublishAsync(eventMessage, RabbitMQConstants.UserProfileUpdatedRoutingKey);

        var userDto = MapToDto(profile);
        return userDto;
    }

    public async Task CreateUserProfileAsync(string userId, string username, string email)
    {
        var existing = await _context.UserProfiles.FirstOrDefaultAsync(u => u.UserId == userId);
        if (existing != null)
        {
            return; // Profile already exists
        }

        var profile = new UserProfile
        {
            UserId = userId,
            Username = username,
            Email = email,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.UserProfiles.Add(profile);
        await _context.SaveChangesAsync();
    }

    private static UserDto MapToDto(UserProfile profile)
    {
        return new UserDto(
            profile.Id,
            profile.Username,
            profile.Email,
            profile.FirstName,
            profile.LastName,
            profile.Bio,
            profile.CreatedAt,
            profile.UpdatedAt
        );
    }
}
