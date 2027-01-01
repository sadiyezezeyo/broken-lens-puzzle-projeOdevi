namespace CameraPuzzle.Domain.Entities;

public class UserCollectible
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int CollectibleItemId { get; set; }
    public DateTime FoundAtUtc { get; set; } = DateTime.UtcNow;
    public CollectibleItem? CollectibleItem { get; set; }
}
