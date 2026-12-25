using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Application.Interfaces;
using CameraPuzzle.Domain.Entities;
using CameraPuzzle.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Infrastructure.Services;

public class MapService : IMapService
{
    private readonly AppDbContext _context;

    public MapService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<MapDto>> GetAllMapsAsync(CancellationToken ct = default)
    {
        return await _context.Maps
            .Include(m => m.CameraParts)
            .OrderBy(m => m.OrderIndex)
            .Select(m => new MapDto(
                m.Id,
                m.OrderIndex,
                m.Name,
                m.Description,
                m.RequiredAbility,
                m.UnlockedAbility,
                m.CameraParts.Select(p => new CameraPartDto(p.Id, p.MapId, p.Name, p.Description, p.TargetX, p.TargetY, p.TargetZ)).ToList()))
            .ToListAsync(ct);
    }

    public async Task<MapDto?> GetMapByIdAsync(int id, CancellationToken ct = default)
    {
        var m = await _context.Maps.Include(x => x.CameraParts).FirstOrDefaultAsync(x => x.Id == id, ct);
        if (m is null) return null;

        return new MapDto(
            m.Id,
            m.OrderIndex,
            m.Name,
            m.Description,
            m.RequiredAbility,
            m.UnlockedAbility,
            m.CameraParts.Select(p => new CameraPartDto(p.Id, p.MapId, p.Name, p.Description, p.TargetX, p.TargetY, p.TargetZ)).ToList());
    }

    public async Task<MapDto> CreateMapAsync(CreateMapRequest request, CancellationToken ct = default)
    {
        var map = new Map
        {
            OrderIndex = request.OrderIndex,
            Name = request.Name,
            Description = request.Description,
            RequiredAbility = request.RequiredAbility,
            UnlockedAbility = request.UnlockedAbility,
            CameraParts =
            [
                new CameraPart
                {
                    Name = request.PartName,
                    Description = request.PartDescription,
                    TargetX = request.TargetX,
                    TargetY = request.TargetY,
                    TargetZ = request.TargetZ
                }
            ]
        };

        _context.Maps.Add(map);
        await _context.SaveChangesAsync(ct);

        return (await GetMapByIdAsync(map.Id, ct))!;
    }

    public async Task<bool> UpdateMapAsync(int id, UpdateMapRequest request, CancellationToken ct = default)
    {
        var map = await _context.Maps.FindAsync([id], ct);
        if (map is null) return false;

        map.OrderIndex = request.OrderIndex;
        map.Name = request.Name;
        map.Description = request.Description;
        map.RequiredAbility = request.RequiredAbility;
        map.UnlockedAbility = request.UnlockedAbility;

        await _context.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteMapAsync(int id, CancellationToken ct = default)
    {
        var map = await _context.Maps.FindAsync([id], ct);
        if (map is null) return false;

        _context.Maps.Remove(map);
        await _context.SaveChangesAsync(ct);
        return true;
    }
}
