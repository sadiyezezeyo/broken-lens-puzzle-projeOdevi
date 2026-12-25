using CameraPuzzle.Domain.Enums;

namespace CameraPuzzle.Domain.Entities;

public class Map
{
    public int Id { get; set; }
    public int OrderIndex { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public CameraAbilityType RequiredAbility { get; set; }
    public CameraAbilityType UnlockedAbility { get; set; }
    public ICollection<CameraPart> CameraParts { get; set; } = new List<CameraPart>();
}
