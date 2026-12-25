---
name: clean-arch-dotnet-api
description: .NET Clean Architecture katmanlarını (Domain, Application, Infrastructure, API, Tests), CQRS/Service desenini ve Swagger/OpenAPI kurulumunu standartlaştırır.
---

# Clean Architecture .NET API Skill

## Katman Yapısı
- `Domain`: Entity'ler (`Map`, `CameraPart`, `PlayerProgress`, `PhotoLog`), Enum'lar (`CameraAbilityType`), Domain kuralları. Dış bağımlılık yok.
- `Application`: DTO'lar, Service arayüzleri ve iş mantığı, doğrulama kuralları.
- `Infrastructure`: `AppDbContext` (EF Core SQLite), Identity yapılandırması, Seed Data (5 harita + Admin/User), Repository/Service implementasyonları.
- `API`: Controller'lar, JWT middleware, Swagger/OpenAPI, global exception handling.
- `Tests`: xUnit ile Service ve Controller birim testleri.
