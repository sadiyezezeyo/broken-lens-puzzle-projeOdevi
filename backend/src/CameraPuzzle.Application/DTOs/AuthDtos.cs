using System.ComponentModel.DataAnnotations;

namespace CameraPuzzle.Application.DTOs;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password);

public record RegisterRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password,
    [MaxLength(100)] string? DisplayName = null);

public record AuthResponse(string Token, string Email, string Role, DateTime ExpiresAtUtc);
