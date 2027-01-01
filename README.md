# Broken Lens Puzzle — 3D Kamera Tamiri ve Keşif Oyunu

> **Canlı Demo (Frontend):** [https://broken-lens-puzzle-proje-odevi.vercel.app/](https://broken-lens-puzzle-proje-odevi.vercel.app/)  
> **Canlı API / Swagger:** [https://broken-lens-puzzle-projeodevi.onrender.com/swagger](https://broken-lens-puzzle-projeodevi.onrender.com/swagger)  
> **Demo Video (Masaüstü & Mobil):** [Masaüstü Demo Videosu](https://drive.google.com/file/d/1mPGXBjetm2mIqlRz84wEgOWKuRO3aB-i/view?usp=sharing) · [Mobil Demo Videosu](https://drive.google.com/file/d/1POejv0zfcoq9VptgCKdQISYGhSGqkIdQ/view?usp=sharing)

---

## Proje Özeti
**Broken Lens Puzzle**, *Viewfinder* oyunundan esinlenen, masaüstü ve mobilde çalışan 3D bir kamera tamiri ve keşif bulmaca oyunudur. Bir kaza sonucu kamerası parçalara ayrılan fotoğrafçı, elindeki eski Polaroid kamerayla **10 farklı atmosferik 3D haritayı** gezer; eksik kamera parçalarını bulup yanındaki tamir masasında kamerasını onarır ve haritaların gizli köşelerindeki **10 nadir koleksiyon eşyasını** çantasına toplar.

## Temel Özellikler
- **Bulanık → Netleşen Giriş & Modern Ana Menü:** Giriş yapılmadan önce bulanık görünen atmosferik doğa arka planı, giriş sonrası netleşerek dikey oyun menüsünü ve 10 bölümlük kilitli **Keşif Haritası**nı açar.
- **10 Farklı Low-Poly 3D Dünya + Bloom Işık Yayılımı:**
  1. *Kristal Mağara Gölü* · 2. *Nilüferli Mantar Bataklığı* · 3. *Yıldız Nehrinde Kristal Kanyon* · 4. *Ateşböcekli Çam Ormanı* · 5. *Antik Portal Tapınağı* · 6. *Buzul Feneri Kıyısı* · 7. *Yağmurlu Gece Şehri* · 8. *Gün Batımı Rüzgar Tepeleri* · 9. *Batık Taş Harabeler* · 10. *Kozmik Gözlemevi*.
- **First-Person Elde Eski Polaroid Kamera:** Yürürken Minecraft Bedrock tarzı sallanma (bobbing) ve gerçek Polaroid deklanşör sesi (`shutter.mp3`) ile fotoğraf çıkarma animasyonu.
- **Yaşayan Köyler, Şehir Trafiği & Koleksiyon Çantası:** Köy haritalarında ışıklı evler, yürüyen ve sohbet eden köylüler; gece şehrinde uzaktan geçen araçlar; her bölümde her açıdan fotoğraflanabilen 10 farklı 3D koleksiyon eşyası.
- **Ses Motoru & Ayarlar Menüsü:** Her haritaya özel Web Audio müziği, yürüme adım sesi, suya yaklaştıkça artan göl/deniz sesi, görüş açısı (FOV), buton boyutu ve mobil yatay döndürme butonu.
- **Çizgi Roman Hikâye Modu:** İlk giriş/yeni oyunda başlangıç hikâyesi ve finalde eve dönüş kapanışı.

## Mimari ve Veritabanı
- **Backend:** .NET Clean Architecture (`Domain`, `Application`, `Infrastructure`, `API`, `Tests`), Repository/Service deseni, Dependency Injection, DTO + `DataAnnotations` doğrulama, `GlobalExceptionMiddleware`, ASP.NET Core Identity (`Admin` / `User`, JWT Bearer), EF Core Code-First (`InitialCreate`, `AddCollectiblesAndTenMaps`) ve 7/7 xUnit birim testi.
- **Frontend:** React, TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), Tailwind CSS.
- **Canlı Veritabanı:** Yerelde SQLite, canlı ortamda kalıcı **Neon PostgreSQL**.
- **ER Diyagramı:** Detaylı şema için [docs/er-diagram.md](docs/er-diagram.md) dosyasına bakabilirsiniz.

## Yerel Kurulum ve Çalıştırma

### 1. Yapılandırma Şablonları
- Backend için [appsettings.example.json](backend/src/CameraPuzzle.API/appsettings.example.json) dosyasını referans alarak `appsettings.json` ayarlarını yapın.
- Frontend için [frontend/.env.example](frontend/.env.example) dosyasını `.env` olarak kopyalayıp `VITE_API_URL` değerini ayarlayın (varsayılan: `http://localhost:5251/api`).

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
| Giriş Ekranı | Ana Menü |
| :---: | :---: |
| ![Masaüstü Giriş](assets/desktop-login.png) | ![Masaüstü Ana Menü](assets/desktop-menu.png) |

| 10 Bölümlük Dünya Haritası | Oyun Ayarları |
| :---: | :---: |
| ![Masaüstü Dünya Haritası](assets/desktop-worldmap.png) | ![Masaüstü Ayarlar](assets/desktop-settings.png) |

### Mobil Görünümler (Dikey & Yatay)
| Mobil Menü | Dünya Haritası | Oyun İçi (Köy & Polaroid) | Oyun İçi (Göl & Orman) |
| :---: | :---: | :---: | :---: |
| ![Mobil Menü](assets/mobile-menu.jpg) | ![Mobil Harita](assets/mobile-worldmap.jpg) | ![Mobil Oyun 1](assets/mobile-gameplay-1.jpg) | ![Mobil Oyun 2](assets/mobile-gameplay-2.jpg) |

## Yapay Zeka Kullanım Beyanı
Bu proje, **Antigravity IDE** üzerinde yapılandırılmış çoklu ajan (`AGENTS.md`, `.agents/agents/`, `.agents/skills/`, `.agents/rules/`) mimarisi kullanılarak geliştirilmiştir. Mimari tasarım, .NET Clean Architecture API katmanı, React Three Fiber 3D sahneleri, birim testler ve görsel varlıklar yapay zeka desteğiyle üretilmiş; hata ayıklama, port/CORS/Neon PostgreSQL yapılandırması, mobil yatay joystick/modal düzeltmeleri ve kullanıcı deneyimi testleri tarafımdan doğrulanıp yönlendirilmiştir. Süreçteki kritik promptlar [PROMPTS.md](PROMPTS.md) dosyasında belgelenmiştir.

## Lisans
Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
