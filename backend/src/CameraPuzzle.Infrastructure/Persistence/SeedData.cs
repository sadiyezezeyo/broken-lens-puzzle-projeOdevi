using CameraPuzzle.Domain.Entities;
using CameraPuzzle.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Infrastructure.Persistence;

public static class SeedData
{
    public static async Task InitializeAsync(
        AppDbContext context,
        UserManager<IdentityUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        await context.Database.EnsureCreatedAsync();

        string[] roles = ["Admin", "User"];
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        if (await userManager.FindByEmailAsync("admin@camerapuzzle.local") is null)
        {
            var admin = new IdentityUser
            {
                UserName = "admin@camerapuzzle.local",
                Email = "admin@camerapuzzle.local",
                EmailConfirmed = true
            };
            await userManager.CreateAsync(admin, "Admin123!");
            await userManager.AddToRoleAsync(admin, "Admin");
        }

        if (await userManager.FindByEmailAsync("player@camerapuzzle.local") is null)
        {
            var player = new IdentityUser
            {
                UserName = "player@camerapuzzle.local",
                Email = "player@camerapuzzle.local",
                EmailConfirmed = true
            };
            await userManager.CreateAsync(player, "Player123!");
            await userManager.AddToRoleAsync(player, "User");
        }

        if (!await context.Maps.AnyAsync())
        {
            var maps = new List<Map>
            {
                new()
                {
                    OrderIndex = 1,
                    Name = "1. Atölye Avlusu",
                    Description = "Sabit ışınlanma noktalarını kullanarak engelin arkasındaki ilk objektif halkasını kadraja al.",
                    RequiredAbility = CameraAbilityType.BasicFocus,
                    UnlockedAbility = CameraAbilityType.Zoom,
                    CameraParts = [new CameraPart { Name = "Objektif Halkası", Description = "Kırık kameranın ana odak halkası.", TargetX = 4f, TargetY = 1.4f, TargetZ = -5f }]
                },
                new()
                {
                    OrderIndex = 2,
                    Name = "2. Saat Kulesi",
                    Description = "Zoom (Telefoto) özelliğini açarak yüksekteki çan kulesinde parlayan merceği yakala.",
                    RequiredAbility = CameraAbilityType.Zoom,
                    UnlockedAbility = CameraAbilityType.Flash,
                    CameraParts = [new CameraPart { Name = "Telefoto Mercek", Description = "Uzak mesafeleri yakınlaştıran cam mercek.", TargetX = 0f, TargetY = 5.5f, TargetZ = -14f }]
                },
                new()
                {
                    OrderIndex = 3,
                    Name = "3. Karanlık Mahzen",
                    Description = "Flaş patlatarak karanlık odada gizlenen deklanşör yayını aydınlat ve fotoğrafla.",
                    RequiredAbility = CameraAbilityType.Flash,
                    UnlockedAbility = CameraAbilityType.XRay,
                    CameraParts = [new CameraPart { Name = "Deklanşör Yayı", Description = "Mekanik deklanşörü tetikleyen hassas yay.", TargetX = -3.5f, TargetY = 1.2f, TargetZ = -6f }]
                },
                new()
                {
                    OrderIndex = 4,
                    Name = "4. Gizli Laboratuvar",
                    Description = "X-Ray filtresini aktif ederek opak kasanın arkasındaki prizma sensörünü ortaya çıkar.",
                    RequiredAbility = CameraAbilityType.XRay,
                    UnlockedAbility = CameraAbilityType.Anamorphic,
                    CameraParts = [new CameraPart { Name = "Prizma Sensörü", Description = "Işığı kıran nadir optik prizma.", TargetX = 3f, TargetY = 1.5f, TargetZ = -5.5f }]
                },
                new()
                {
                    OrderIndex = 5,
                    Name = "5. Kozmik Gözlemevi",
                    Description = "Pozlama (Zamanlama) özelliğini açarak yörüngede hareket eden son kamera parçasını kadrajın tam ortasındayken yakala.",
                    RequiredAbility = CameraAbilityType.Anamorphic,
                    UnlockedAbility = CameraAbilityType.Anamorphic,
                    CameraParts = [new CameraPart { Name = "Ana Gövde Çekirdeği", Description = "Kamerayı tamamen onaran son parça.", TargetX = 0f, TargetY = 2.2f, TargetZ = -6.5f }]
                }
            };

            context.Maps.AddRange(maps);
            await context.SaveChangesAsync();
        }
    }
}
