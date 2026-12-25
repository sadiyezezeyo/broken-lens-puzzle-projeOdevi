namespace CameraPuzzle.Application.Interfaces;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAtUtc) GenerateToken(string userId, string email, string role);
}
