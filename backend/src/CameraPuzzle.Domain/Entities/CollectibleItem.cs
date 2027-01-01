namespace CameraPuzzle.Domain.Entities;

public class CollectibleItem
{
    public int Id { get; set; }
    public int MapId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string IconKey { get; set; } = string.Empty;
    public float PosX { get; set; }
    public float PosY { get; set; }
    public float PosZ { get; set; }
    public Map? Map { get; set; }
}
