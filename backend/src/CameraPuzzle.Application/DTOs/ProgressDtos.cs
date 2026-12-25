using CameraPuzzle.Domain.Enums;

namespace CameraPuzzle.Application.DTOs;

public record CompleteMapRequest(int MapId, double CompletionSeconds, int Score);
public record LogPhotoRequest(int MapId, string NodeName, CameraAbilityType ActiveAbility, bool IsPartDetected);

public record PlayerProgressDto(
    int MapId,
    string MapName,
    int OrderIndex,
    bool IsCompleted,
    int Score,
    double CompletionSeconds,
    DateTime UpdatedAtUtc);

public record LeaderboardEntryDto(string UserEmail, int CompletedMaps, int TotalScore, double TotalSeconds);
