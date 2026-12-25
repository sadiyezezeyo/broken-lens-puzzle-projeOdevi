namespace CameraPuzzle.Domain.Entities;

public class PlayerProgress
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int MapId { get; set; }
    public bool IsCompleted { get; set; }
    public int Score { get; set; }
    public double CompletionSeconds { get; set; }
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
    public Map? Map { get; set; }
}
