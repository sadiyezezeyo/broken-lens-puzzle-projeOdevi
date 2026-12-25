---
name: identity-jwt-sqlite
description: ASP.NET Core Identity (Admin/User rolleri), JWT Bearer token üretimi/doğrulaması ve SQLite Code-First migration süreçlerini yönetir.
---

# Identity, JWT & SQLite Skill

## Kurallar
- Roller: `Admin` ve `User`.
- İlk çalıştırmada `SeedData` ile varsayılan Admin ve örnek User hesapları ile 5 harita + 5 kamera parçası veritabanına eklenir.
- Tüm oyun ilerleme endpoint'leri `[Authorize]` ile korunur; harita/parça CRUD endpoint'leri `[Authorize(Roles = "Admin")]` gerektirir.
- JWT secret, issuer ve audience değerleri `appsettings.json` üzerinden okunur.
