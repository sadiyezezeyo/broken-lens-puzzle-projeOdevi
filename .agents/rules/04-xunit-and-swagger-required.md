# Kural 4: xUnit Testleri ve Swagger/OpenAPI Zorunluluğu

- Her yeni `Application` servisi ve kritik `API` controller'ı için xUnit birim testleri yazılmalıdır.
- Tüm RESTful API endpoint'leri Swagger/OpenAPI üzerinde test edilebilir ve JWT Authorize butonuyla yapılandırılmış olmalıdır.
- Kod tesliminden önce `dotnet test` hatasız geçmelidir.
