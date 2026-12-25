namespace CameraPuzzle.Application.DTOs;

public record LoginRequest(string Email, string Password);
public record RegisterRequest(string Email, string Password, string? DisplayName);
public record AuthResponse(string Token, string Email, string Role, DateTime ExpiresAtUtc);
