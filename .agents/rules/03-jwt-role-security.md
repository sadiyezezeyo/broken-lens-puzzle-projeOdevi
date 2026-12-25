# Kural 3: JWT ve Rol Tabanlı Güvenlik

- Tüm kullanıcı ilerleme, skor ve fotoğraf log endpoint'leri JWT Bearer `[Authorize]` ile korunmalıdır.
- Harita ve kamera parçası ekleme/güncelleme/silme (CRUD) işlemleri yalnızca `Admin` rolüne (`[Authorize(Roles = "Admin")]`) açık olmalıdır.
- Şifreler veya JWT gizli anahtarları asla istemci koduna veya düz metin olarak kaynak koda gömülmemelidir.
