using CameraPuzzle.Application.DTOs;

namespace CameraPuzzle.Application.Interfaces;

public interface IMapService
{
    Task<List<MapDto>> GetAllMapsAsync(CancellationToken ct = default);
    Task<MapDto?> GetMapByIdAsync(int id, CancellationToken ct = default);
    Task<MapDto> CreateMapAsync(CreateMapRequest request, CancellationToken ct = default);
    Task<bool> UpdateMapAsync(int id, UpdateMapRequest request, CancellationToken ct = default);
    Task<bool> DeleteMapAsync(int id, CancellationToken ct = default);
}
