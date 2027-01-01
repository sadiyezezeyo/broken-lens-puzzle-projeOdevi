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

        // Ensure new tables exist on pre-existing databases (SQLite / PostgreSQL)
        try
        {
            _ = await context.CollectibleItems.CountAsync();
        }
        catch
        {
            await context.Database.EnsureDeletedAsync();
            await context.Database.EnsureCreatedAsync();
        }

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

        if (await context.Maps.CountAsync() < 10)
        {
            context.UserCollectibles.RemoveRange(await context.UserCollectibles.ToListAsync());
            context.CollectibleItems.RemoveRange(await context.CollectibleItems.ToListAsync());
            context.PlayerProgresses.RemoveRange(await context.PlayerProgresses.ToListAsync());
            context.Maps.RemoveRange(await context.Maps.ToListAsync());
            await context.SaveChangesAsync();

            var maps = new List<Map>
            {
                new()
                {
                    OrderIndex = 1,
                    Name = "1. Kristal Mağara Gölü",
                    Description = "Mor kayaların ortasındaki parlayan gölün çevresinde ilk objektif halkasını ara.",
                    RequiredAbility = CameraAbilityType.BasicFocus,
                    UnlockedAbility = CameraAbilityType.BasicFocus,
                    CameraParts = [new CameraPart { Name = "Objektif Ön Halkası", Description = "DSLR objektifin ön koruma ve odak halkası.", TargetX = 4.2f, TargetY = 1.6f, TargetZ = -6.0f }]
                },
                new()
                {
                    OrderIndex = 2,
                    Name = "2. Nilüferli Mantar Bataklığı",
                    Description = "Parlayan mantarlar ve dev sarmaşıklar arasında odak motorunu bul.",
                    RequiredAbility = CameraAbilityType.BasicFocus,
                    UnlockedAbility = CameraAbilityType.Zoom,
                    CameraParts = [new CameraPart { Name = "Otomatik Odak Motoru", Description = "Uzak hedefleri netleştiren sessiz motor.", TargetX = -4.5f, TargetY = 1.7f, TargetZ = -7.0f }]
                },
                new()
                {
                    OrderIndex = 3,
                    Name = "3. Yıldız Nehrinde Kristal Kanyon",
                    Description = "Zoom (Telefoto) özelliğini açarak parlayan nehrin karşısındaki kanyonda merceği yakala.",
                    RequiredAbility = CameraAbilityType.Zoom,
                    UnlockedAbility = CameraAbilityType.Zoom,
                    CameraParts = [new CameraPart { Name = "Telefoto Ön Mercek", Description = "Uzak mesafeleri yakınlaştıran kristal cam.", TargetX = 0f, TargetY = 5.2f, TargetZ = -15.5f }]
                },
                new()
                {
                    OrderIndex = 4,
                    Name = "4. Ateşböcekli Çam Ormanı",
                    Description = "Yosunlu çamların arasındaki yüksek kaya geçidinde telefoto diyaframını fotoğrafla.",
                    RequiredAbility = CameraAbilityType.Zoom,
                    UnlockedAbility = CameraAbilityType.Flash,
                    CameraParts = [new CameraPart { Name = "Diyafram Bıçakları", Description = "Işık girişini ayarlayan hassas mekanizma.", TargetX = 3.8f, TargetY = 4.8f, TargetZ = -14.0f }]
                },
                new()
                {
                    OrderIndex = 5,
                    Name = "5. Antik Portal Tapınağı",
                    Description = "Karanlık tapınak kalıntılarında Flaş patlatarak gizlenen flaş kondansatörünü aydınlat.",
                    RequiredAbility = CameraAbilityType.Flash,
                    UnlockedAbility = CameraAbilityType.Flash,
                    CameraParts = [new CameraPart { Name = "Flaş Kondansatörü", Description = "Karanlık mekanları aydınlatan enerji birimi.", TargetX = -3.6f, TargetY = 1.5f, TargetZ = -6.5f }]
                },
                new()
                {
                    OrderIndex = 6,
                    Name = "6. Buzul Feneri Kıyısı",
                    Description = "Sisli gece kıyısında Flaş ışığıyla buzulların arasındaki deklanşör yayını bul.",
                    RequiredAbility = CameraAbilityType.Flash,
                    UnlockedAbility = CameraAbilityType.XRay,
                    CameraParts = [new CameraPart { Name = "Deklanşör Yayı", Description = "Mekanik perdeyi tetikleyen titanyum yay.", TargetX = 3.2f, TargetY = 1.4f, TargetZ = -7.0f }]
                },
                new()
                {
                    OrderIndex = 7,
                    Name = "7. Yağmurlu Gece Şehri",
                    Description = "X-Ray filtresini takarak mühürlü metal kasanın içindeki optik prizmayı ortaya çıkar.",
                    RequiredAbility = CameraAbilityType.XRay,
                    UnlockedAbility = CameraAbilityType.XRay,
                    CameraParts = [new CameraPart { Name = "Optik Prizma", Description = "Görüntüyü vizöre aktaran beşgen cam prizma.", TargetX = 0f, TargetY = 1.6f, TargetZ = -6.5f }]
                },
                new()
                {
                    OrderIndex = 8,
                    Name = "8. Gün Batımı Rüzgar Tepeleri",
                    Description = "X-Ray filtresiyle taş yel değirmeninin kapalı bölmesindeki sensör kartını yakala.",
                    RequiredAbility = CameraAbilityType.XRay,
                    UnlockedAbility = CameraAbilityType.Anamorphic,
                    CameraParts = [new CameraPart { Name = "CMOS Görüntü Sensörü", Description = "Işığı dijital kareye dönüştüren ana sensör.", TargetX = -2.5f, TargetY = 1.8f, TargetZ = -6.5f }]
                },
                new()
                {
                    OrderIndex = 9,
                    Name = "9. Batık Taş Harabeler",
                    Description = "Pozlama (Zamanlama) özelliğiyle su altı kemerleri arasında süzülen vizör çerçevesini yakala.",
                    RequiredAbility = CameraAbilityType.Anamorphic,
                    UnlockedAbility = CameraAbilityType.Anamorphic,
                    CameraParts = [new CameraPart { Name = "Vizör Gözlüğü", Description = "Kameranın netlik penceresini tamamlayan parça.", TargetX = 0f, TargetY = 2.4f, TargetZ = -6.5f }]
                },
                new()
                {
                    OrderIndex = 10,
                    Name = "10. Kozmik Gözlemevi",
                    Description = "Son bölüm! Pozlama modunda yörüngede dönen ana gövde çekirdeğini tam ortadayken yakala.",
                    RequiredAbility = CameraAbilityType.Anamorphic,
                    UnlockedAbility = CameraAbilityType.Anamorphic,
                    CameraParts = [new CameraPart { Name = "Ana Gövde Çekirdeği", Description = "Kamerayı tamamen onaran son parça.", TargetX = 0f, TargetY = 2.6f, TargetZ = -7.0f }]
                }
            };

            context.Maps.AddRange(maps);
            await context.SaveChangesAsync();

            var collectibles = new List<CollectibleItem>
            {
                new() { MapId = maps[0].Id, Name = "Parlayan Kuvars", Description = "Kristal mağaranın kıyısında unutulmuş mor bir kuvars parçası.", Category = "Mineral", IconKey = "crystal", PosX = -6.2f, PosY = 0.8f, PosZ = -3.8f },
                new() { MapId = maps[1].Id, Name = "Işıltılı Mantar", Description = "Nilüferlerin yanında parlayan nadir bir gece mantarı.", Category = "Doğa", IconKey = "mushroom", PosX = 5.8f, PosY = 0.7f, PosZ = -4.2f },
                new() { MapId = maps[2].Id, Name = "Yıldız Pusulası", Description = "Kanyon gezginlerinden kalma pirinç pusula.", Category = "Antika", IconKey = "compass", PosX = -5.5f, PosY = 0.9f, PosZ = -3.0f },
                new() { MapId = maps[3].Id, Name = "Ahşap Kedi Heykeli", Description = "Yaşlı çam ağacının arkasında saklı el oyması kedi heykeli.", Category = "Heykel", IconKey = "cat", PosX = -6.8f, PosY = 0.8f, PosZ = -5.2f },
                new() { MapId = maps[4].Id, Name = "Tapınak Anahtarı", Description = "Yosun tutmuş taş sütunun dibindeki antik bronz anahtar.", Category = "Antika", IconKey = "key", PosX = 5.4f, PosY = 0.8f, PosZ = -4.0f },
                new() { MapId = maps[5].Id, Name = "Buzul Deniz Kabuğu", Description = "Fener kıyısında donmuş sedefli deniz kabuğu.", Category = "Doğa", IconKey = "shell", PosX = -5.9f, PosY = 0.7f, PosZ = -4.5f },
                new() { MapId = maps[6].Id, Name = "Mini Neon Fener", Description = "Çatı köşesinde hâlâ ışıldayan minyatür sokak feneri.", Category = "Teknoloji", IconKey = "lantern", PosX = 6.0f, PosY = 0.9f, PosZ = -3.5f },
                new() { MapId = maps[7].Id, Name = "Pirinç Dişli", Description = "Eski yel değirmeninden düşmüş işlemeli çark.", Category = "Mekanik", IconKey = "gear", PosX = 5.6f, PosY = 0.8f, PosZ = -4.8f },
                new() { MapId = maps[8].Id, Name = "Biyolüminesan İnci", Description = "Batık kemerlerin gölgesinde parlayan mavi inci.", Category = "Mineral", IconKey = "pearl", PosX = -5.2f, PosY = 0.8f, PosZ = -4.6f },
                new() { MapId = maps[9].Id, Name = "Göktaşı Madalyonu", Description = "Kozmik gözlemevinde süzülen yıldız işlemeli madalyon.", Category = "Kozmik", IconKey = "star", PosX = 5.5f, PosY = 1.1f, PosZ = -4.4f }
            };

            context.CollectibleItems.AddRange(collectibles);
            await context.SaveChangesAsync();
        }
    }
}
