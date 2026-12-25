namespace CameraPuzzle.Domain.Entities;

public class CameraPart
{
    public int Id { get; set; }
    public int MapId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public float TargetX { get; set; }
    public float TargetY { get; set; }
    public float TargetZ { get; set; }
    public Map? Map { get; set; }
}
