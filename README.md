# Broken Lens Puzzle — 3D Kamera Tamiri ve Bulmaca Oyunu

> **Canlı Demo (Frontend):** [https://broken-lens-puzzle-proje-odevi.vercel.app/](https://broken-lens-puzzle-proje-odevi.vercel.app/)  
> **Canlı API / Swagger:** [https://broken-lens-puzzle-projeodevi.onrender.com/swagger](https://broken-lens-puzzle-projeodevi.onrender.com/swagger)  
> **Demo Video (60–90 sn):** [Google Drive Demo Videosu](https://drive.google.com/file/d/1BbjWcEOH9oPKBVl51kZ-LckzatiopanA/view?usp=sharing)

---

## Proje Özeti
**Broken Lens Puzzle**, *Viewfinder* oyunundan esinlenen, masaüstü ve mobilde çalışan 3D bir kamera tamiri ve keşif bulmaca oyunudur. Bir kaza sonucu kamerası 5 parçaya ayrılan fotoğrafçı, elindeki eski kamerayla 5 farklı tematik 3D haritayı gezer; sabit ışınlanma noktaları arasında geçiş yaparak doğru açıdan ve doğru kamera donanımını takarak fotoğraflar çeker, eksik parçaları bulup yanındaki 3D tamir masasında kamerasını onarır.

## Temel Özellikler
- **Çizgi Roman Hikâye Modu:** Girişte ve finalde çoklu panelli, 3. şahıs anlatıcı kutulu çizgi roman hikâye akışı.
- **5 Tematik Cel-Shaded 3D Harita:**
  1. *Orman & Irmak:* Temel Odak ile ilk objektif halkasını bulma.
  2. *Gün Batımı Çayırlığı:* Telefoto Zoom ile yüksekteki merceği yakalama.
  3. *Karanlık Gece Şehri:* Flaş modülü ile karanlıkta gizli deklanşör parçasını aydınlatma.
  4. *Turkuaz Sahil:* X-Ray filtresi ile kasa arkasındaki sensörü ortaya çıkarma.
  5. *Galaksi & Uzay:* Uzun Pozlama / Zamanlama ile hareketli son parçayı yakalama.
- **Sahne İçi 3D Tamir Masası:** Bulunan parçalar masada canlı/parlak, bulunmayanlar soluk görünür; parçalar doğrudan masadan takılıp çıkarılabilir.
- **WASD Olmadan Mobil & Masaüstü Kontrol:** Sabit noktalara ışınlanma, tek parmak/fare sürükleme ile bakış, tek tuşla fotoğraf çekme ve Polaroid inceleme.
- **Web Audio API Ses Efektleri:** Deklanşör, parça tak-çıkar ve ışınlanma sesleri.

## Mimari ve Veritabanı
- **Backend:** .NET Clean Architecture (`Domain`, `Application`, `Infrastructure`, `API`, `Tests`), Repository deseni, Dependency Injection, DTO + Global Exception Handling, ASP.NET Core Identity (`Admin` / `User`, JWT Bearer), EF Core Code-First (SQLite) ve xUnit birim testleri.
- **Frontend:** React, TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`), Tailwind CSS.
- **ER Diyagramı:** Detaylı şema için [docs/er-diagram.md](docs/er-diagram.md) dosyasına bakabilirsiniz.

## Yerel Kurulum ve Çalıştırma

### 1. Yapılandırma Şablonları
- Backend için `backend/src/CameraPuzzle.API/appsettings.example.json` dosyasını referans alarak `appsettings.json` ayarlarını yapın.
- Frontend için `frontend/.env.example` dosyasını `.env` olarak kopyalayıp `VITE_API_URL` değerini ayarlayın (varsayılan: `http://localhost:5251/api`).

### 2. Backend
```powershell
cd backend
dotnet test tests/CameraPuzzle.Tests/CameraPuzzle.Tests.csproj
dotnet run --project src/CameraPuzzle.API/CameraPuzzle.API.csproj
```
- Swagger UI: `http://localhost:5251/swagger`
- Varsayılan Kullanıcılar (Seed Data):
  - **Admin:** `admin@camerapuzzle.local` / `Admin123!`
  - **User:** `player@camerapuzzle.local` / `Player123!`

### 3. Frontend
```powershell
cd frontend
npm.cmd install
npm.cmd run dev -- --host
```

## Ekran Görüntüleri

### Masaüstü Görünümleri
| Giriş Ekranı | Çizgi Roman Hikâye |
| :---: | :---: |
| ![Masaüstü Giriş](assets/desktop-login.jpg) | ![Masaüstü Çizgi Roman](assets/desktop-comic-intro.jpg) |

| 1. Harita (Orman & Irmak + Tamir Masası) | 3. Harita (Karanlık Şehir & Flaş) |
| :---: | :---: |
| ![Masaüstü Harita 1](assets/desktop-gameplay-1.jpg) | ![Masaüstü Harita 3](assets/desktop-gameplay-3.jpg) |

### Mobil Görünümler
| Giriş | Çizgi Roman | 3D Oyun İçi | Final |
| :---: | :---: | :---: | :---: |
| ![Mobil Giriş](assets/mobile-login.jpg) | ![Mobil Hikâye](assets/mobile-comic-intro.jpg) | ![Mobil Oyun](assets/mobile-gameplay.jpg) | ![Mobil Final](assets/mobile-finale.jpg) |

## Yapay Zeka Kullanım Beyanı
Bu proje, **Antigravity IDE** üzerinde yapılandırılmış çoklu ajan (`AGENTS.md`, `.agents/agents/`, `.agents/skills/`, `.agents/rules/`) mimarisi kullanılarak geliştirilmiştir. Mimari tasarım, .NET Clean Architecture API katmanı, React Three Fiber 3D sahneleri, birim testler ve çizgi roman görselleri yapay zeka desteğiyle üretilmiş; hata ayıklama, port/CORS yapılandırması, mobil kaydırma düzeltmeleri ve kullanıcı deneyimi testleri tarafımdan doğrulanıp yönlendirilmiştir. Süreçteki kritik promptlar [PROMPTS.md](PROMPTS.md) dosyasında belgelenmiştir.

## Lisans
Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
