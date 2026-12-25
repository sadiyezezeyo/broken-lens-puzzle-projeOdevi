# Kural 1: Clean Architecture Katman Sınırları

- `Domain` katmanı hiçbir harici kütüphaneye (EF Core, Identity, ASP.NET) bağımlı olamaz.
- `Application` katmanı yalnızca `Domain`'e bağımlıdır; `Infrastructure` veya `API` katmanlarına referans veremez.
- Controller'lar doğrudan `AppDbContext` kullanamaz; tüm iş mantığı `Application` servisleri üzerinden yürütülür.
