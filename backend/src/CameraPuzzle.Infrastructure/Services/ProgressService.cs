using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Application.Interfaces;
using CameraPuzzle.Domain.Entities;
using CameraPuzzle.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Infrastructure.Services;

public class ProgressService : IProgressService
{
    private readonly AppDbContext _context;

    public ProgressService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<PlayerProgressDto>> GetUserProgressAsync(string userId, CancellationToken ct = default)
    {
        return await _context.PlayerProgresses
            .Include(p => p.Map)
            .Where(p => p.UserId == userId)
            .OrderBy(p => p.Map != null ? p.Map.OrderIndex : p.MapId)
            .Select(p => new PlayerProgressDto(
                p.MapId,
                p.Map != null ? p.Map.Name : string.Empty,
                p.Map != null ? p.Map.OrderIndex : 0,
                p.IsCompleted,
                p.Score,
                p.CompletionSeconds,
                p.UpdatedAtUtc))
            .ToListAsync(ct);
    }

    public async Task<PlayerProgressDto> CompleteMapAsync(string userId, CompleteMapRequest request, CancellationToken ct = default)
    {
        var map = await _context.Maps.FindAsync([request.MapId], ct)
                  ?? throw new KeyNotFoundException($"Map {request.MapId} not found.");

        var progress = await _context.PlayerProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.MapId == request.MapId, ct);

        if (progress is null)
        {
            progress = new PlayerProgress
            {
                UserId = userId,
                MapId = request.MapId,
                IsCompleted = true,
                Score = request.Score,
                CompletionSeconds = request.CompletionSeconds,
                UpdatedAtUtc = DateTime.UtcNow
            };
            _context.PlayerProgresses.Add(progress);
        }
        else
        {
            progress.IsCompleted = true;
            progress.Score = Math.Max(progress.Score, request.Score);
            progress.CompletionSeconds = Math.Min(progress.CompletionSeconds, request.CompletionSeconds);
            progress.UpdatedAtUtc = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(ct);

        return new PlayerProgressDto(
            map.Id,
            map.Name,
            map.OrderIndex,
            progress.IsCompleted,
            progress.Score,
            progress.CompletionSeconds,
            progress.UpdatedAtUtc);
    }

    public async Task LogPhotoAsync(string userId, LogPhotoRequest request, CancellationToken ct = default)
    {
        _context.PhotoLogs.Add(new PhotoLog
        {
            UserId = userId,
            MapId = request.MapId,
            NodeName = request.NodeName,
            ActiveAbility = request.ActiveAbility,
            IsPartDetected = request.IsPartDetected,
            CapturedAtUtc = DateTime.UtcNow
        });

        await _context.SaveChangesAsync(ct);
    }

    public async Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(CancellationToken ct = default)
    {
        var grouped = await _context.PlayerProgresses
            .Where(p => p.IsCompleted)
            .GroupBy(p => p.UserId)
            .Select(g => new
            {
                UserId = g.Key,
                CompletedMaps = g.Count(),
                TotalScore = g.Sum(x => x.Score),
                TotalSeconds = g.Sum(x => x.CompletionSeconds)
            })
            .OrderByDescending(x => x.TotalScore)
            .ThenBy(x => x.TotalSeconds)
            .Take(10)
            .ToListAsync(ct);

        var userIds = grouped.Select(g => g.UserId).ToList();
        var users = await _context.Users
            .Where(u => userIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.Email ?? u.UserName ?? "Unknown", ct);

        return grouped.Select(g => new LeaderboardEntryDto(
            users.GetValueOrDefault(g.UserId, "Player"),
            g.CompletedMaps,
            g.TotalScore,
            Math.Round(g.TotalSeconds, 2))).ToList();
    }

    public async Task ResetProgressAsync(string userId, CancellationToken ct = default)
    {
        var progresses = await _context.PlayerProgresses
            .Where(p => p.UserId == userId)
            .ToListAsync(ct);

        var logs = await _context.PhotoLogs
            .Where(l => l.UserId == userId)
            .ToListAsync(ct);

        var collectibles = await _context.UserCollectibles
            .Where(uc => uc.UserId == userId)
            .ToListAsync(ct);

        _context.PlayerProgresses.RemoveRange(progresses);
        _context.PhotoLogs.RemoveRange(logs);
        _context.UserCollectibles.RemoveRange(collectibles);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<List<CollectibleItemDto>> GetCollectiblesAsync(string userId, CancellationToken ct = default)
    {
        var foundIds = await _context.UserCollectibles
            .Where(uc => uc.UserId == userId)
            .Select(uc => uc.CollectibleItemId)
            .ToListAsync(ct);

        var foundSet = foundIds.ToHashSet();

        return await _context.CollectibleItems
            .Include(c => c.Map)
            .OrderBy(c => c.Map != null ? c.Map.OrderIndex : c.MapId)
            .Select(c => new CollectibleItemDto(
                c.Id,
                c.MapId,
                c.Map != null ? c.Map.Name : string.Empty,
                c.Name,
                c.Description,
                c.Category,
                c.IconKey,
                c.PosX,
                c.PosY,
                c.PosZ,
                foundSet.Contains(c.Id)))
            .ToListAsync(ct);
    }

    public async Task<CollectibleItemDto> CollectItemAsync(string userId, int collectibleId, CancellationToken ct = default)
    {
        var item = await _context.CollectibleItems
            .Include(c => c.Map)
            .FirstOrDefaultAsync(c => c.Id == collectibleId, ct)
            ?? throw new KeyNotFoundException($"Collectible {collectibleId} not found.");

        var exists = await _context.UserCollectibles
            .AnyAsync(uc => uc.UserId == userId && uc.CollectibleItemId == collectibleId, ct);

        if (!exists)
        {
            _context.UserCollectibles.Add(new UserCollectible
            {
                UserId = userId,
                CollectibleItemId = collectibleId,
                FoundAtUtc = DateTime.UtcNow
            });
            await _context.SaveChangesAsync(ct);
        }

        return new CollectibleItemDto(
            item.Id,
            item.MapId,
            item.Map != null ? item.Map.Name : string.Empty,
            item.Name,
            item.Description,
            item.Category,
            item.IconKey,
            item.PosX,
            item.PosY,
            item.PosZ,
            true);
    }
}
