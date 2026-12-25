using CameraPuzzle.Domain.Enums;

namespace CameraPuzzle.Domain.Entities;

public class PhotoLog
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int MapId { get; set; }
    public string NodeName { get; set; } = string.Empty;
    public CameraAbilityType ActiveAbility { get; set; }
    public bool IsPartDetected { get; set; }
    public DateTime CapturedAtUtc { get; set; } = DateTime.UtcNow;
}
