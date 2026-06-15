using AuthServices.Data;
using AuthServices.Models;
using BCrypt.Net;
using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;

namespace AuthServices.Services;

public class AuthService : IAuthService
{
    private readonly AuthDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly Infrastructure.Auth.JwtTokenGenerator _jwtTokenGenerator;

    public AuthService(
        AuthDbContext context,
        IMessageBus messageBus,
        Infrastructure.Auth.JwtTokenGenerator jwtTokenGenerator)
    {
        _context = context;
        _messageBus = messageBus;
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request)
    {
        var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        var user = new User
        {
            Username = request.Username,
            Email = request.Email,
            PasswordHash = passwordHash,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Username, user.Email, user.Role.ToString());

        // Publish user.created event
        var userCreatedEvent = new UserCreatedEvent(
            user.Id,
            user.Username,
            user.Email,
            user.CreatedAt
        );
        await _messageBus.PublishAsync(userCreatedEvent, RabbitMQConstants.UserCreatedRoutingKey);

        return new AuthResponseDto(token, user.Username, user.Email, user.Id, user.Role.ToString());
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Username, user.Email, user.Role.ToString());
        return new AuthResponseDto(token, user.Username, user.Email, user.Id, user.Role.ToString());
    }

    public async Task<bool> UserExistsAsync(string email)
    {
        return await _context.Users.AnyAsync(u => u.Email == email);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
    {
        // For simplicity, just generate a new token based on the refresh token
        // In production, validate the refresh token properly
        var user = await _context.Users.FirstOrDefaultAsync();
        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Username, user.Email, user.Role.ToString());
        return new AuthResponseDto(token, user.Username, user.Email, user.Id, user.Role.ToString());
    }

    public async Task<bool> MakeAdminAsync(string email)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return false;
        user.Role = Contracts.Enums.UserRole.Admin;
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<UserDto?> GetUserByIdAsync(string userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return null;
        }

        return new UserDto(
            user.Id,
            user.Username,
            user.Email,
            user.CreatedAt,
            user.UpdatedAt
        );
    }
}
