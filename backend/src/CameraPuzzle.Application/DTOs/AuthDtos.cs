using System.ComponentModel.DataAnnotations;

namespace CameraPuzzle.Application.DTOs;

public record LoginRequest(
    [property: Required, EmailAddress] string Email,
    [property: Required, MinLength(6)] string Password);

public record RegisterRequest(
    [property: Required, EmailAddress] string Email,
    [property: Required, MinLength(6)] string Password,
    [property: MaxLength(100)] string? DisplayName);

public record AuthResponse(string Token, string Email, string Role, DateTime ExpiresAtUtc);
