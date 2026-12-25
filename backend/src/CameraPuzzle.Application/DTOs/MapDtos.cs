using CameraPuzzle.Domain.Enums;

namespace CameraPuzzle.Application.DTOs;

public record CameraPartDto(int Id, int MapId, string Name, string Description, float TargetX, float TargetY, float TargetZ);

public record MapDto(
    int Id,
    int OrderIndex,
    string Name,
    string Description,
    CameraAbilityType RequiredAbility,
    CameraAbilityType UnlockedAbility,
    List<CameraPartDto> CameraParts);

public record CreateMapRequest(
    int OrderIndex,
    string Name,
    string Description,
    CameraAbilityType RequiredAbility,
    CameraAbilityType UnlockedAbility,
    string PartName,
    string PartDescription,
    float TargetX,
    float TargetY,
    float TargetZ);

public record UpdateMapRequest(
    int OrderIndex,
    string Name,
    string Description,
    CameraAbilityType RequiredAbility,
    CameraAbilityType UnlockedAbility);
