using CameraPuzzle.Application.DTOs;

namespace CameraPuzzle.Application.Interfaces;

public interface IProgressService
{
    Task<List<PlayerProgressDto>> GetUserProgressAsync(string userId, CancellationToken ct = default);
    Task<PlayerProgressDto> CompleteMapAsync(string userId, CompleteMapRequest request, CancellationToken ct = default);
    Task LogPhotoAsync(string userId, LogPhotoRequest request, CancellationToken ct = default);
    Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(CancellationToken ct = default);
    Task ResetProgressAsync(string userId, CancellationToken ct = default);
    Task<List<CollectibleItemDto>> GetCollectiblesAsync(string userId, CancellationToken ct = default);
    Task<CollectibleItemDto> CollectItemAsync(string userId, int collectibleId, CancellationToken ct = default);
}
