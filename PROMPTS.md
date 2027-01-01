# PROMPTS.md — Yapay Zeka Geliştirme Süreci ve Prompt Kayıtları

Bu dosya, **Broken Lens Puzzle** projesinin Antigravity IDE üzerinde geliştirilmesi sırasında kullanılan kritik promptları, slash komutlarını, üretilen çıktıları ve yapılan manuel müdahaleleri belgelemektedir.

---

## Kullanılan Antigravity Slash Komutları
1. `/grill-me` — Oyun mekaniği, 5 harita tasarımı, Clean Architecture katmanları ve mobil kontrol uyumluluğunun mülakat ile netleştirilmesi.
2. `/plan` — Backend (.NET Clean Architecture + EF Core SQLite + Identity JWT + xUnit) ve Frontend (React Three Fiber + Tailwind CSS) uygulama planının çıkarılması.
3. `/teamwork` / Çoklu Ajan Orkestrasyonu — `AGENTS.md`, `.agents/agents/`, `.agents/skills/` ve `.agents/rules/` yapısının koordineli şekilde çalıştırılması.

---

## Kritik Promptlar ve Çıktı Özetleri

### 1. Tasarım Netleştirme (`/grill-me`)
- **Prompt:**
  > `/grill-me` Viewfinder oyunundan esinlenen, masaüstü ve mobilde çalışan 3D bir "Kamera Tamiri ve Perspektif Bulmaca Oyunu" yapacağım. Oyuncu kaza sonucu 5 haritaya dağılan kamera parçalarını eski bir kamerayla bulmaya çalışıyor. Yürüme (WASD) yok; haritalarda sabit noktalar arası ışınlanma ve fare/dokunmatik sürükleme ile etrafa bakıp tek tuşla fotoğraf çekme var. Çekilen fotoğrafta parça görünürse seçip bölümü geçiyoruz ve kamera yeni bir özellik kazanıyor. Backend: .NET Clean Architecture RESTful API + EF Core Code-First + Identity (Admin/User) + xUnit. Frontend: React + Three.js (React Three Fiber) + Tailwind CSS. Ödev yönergemdeki 100 puanlık kriterlere göre bu oyunun mimarisini, 5 haritanın mekaniklerini, veritabanı tablolarını ve mobil kontrol tasarımını benimle mülakat yaparak netleştir.
- **Üretilen Çıktı Özeti:** 5 haritanın yetenek ilerleyişi (Temel Odak, Zoom, Flaş, X-Ray, Zamanlama/Pozlama), SQLite + JWT Bearer kimlik doğrulama kararı ve sabit nokta ışınlanma kontrol şeması belirlendi.
- **Manuel Müdahale:** Veritabanı olarak kurulumsuz hızlı geliştirme için SQLite + JWT Bearer (Admin/User rolleri) seçeneği onaylandı.

### 2. Çoklu Ajan, Skill ve Rule Altyapısının Kurulması
- **Prompt:**
  > Ödev yönergesine uygun olarak `.gitignore`, `LICENSE` (MIT) ve çoklu ajan yapısını kur: Kök dizinde `AGENTS.md`, `.agents/agents/` altında 1 Yönetici + 3 Uzman Ajan (biri salt okunur denetim ajanı), `.agents/skills/<skill-adi>/SKILL.md` altında 5 Skill, `.agents/rules/` altında 5 Rule. Tüm dosya ve ajan isimleri projemize özgün olsun ve her ajan/skill dosyasının en üstünde `---` YAML bloğunda `name` ve `description` bulunsun.
- **Üretilen Çıktı Özeti:** `camera-puzzle-director`, `dotnet-clean-architect`, `r3f-perspective-engineer` ve salt okunur `rubric-qa-auditor` ajanları ile 5 skill ve 5 rule dosyası oluşturuldu.
- **Manuel Müdahale:** Oluşturulan dosyalar incelenerek `Accept all` ile onaylandı ve ilk anlamlı commit (`chore:`) atıldı.

### 3. Mimari Planlama ve Geliştirme (`/plan`)
- **Prompt:**
  > `/plan` Netleştirdiğimiz tasarım ve kurduğumuz ajan/skill/rule kurallarına göre Backend (Clean Architecture + EF Core + Identity + Swagger + xUnit) ve Frontend (React + Three.js + Tailwind) geliştirme planını çıkar, ardından adım adım kodlamaya geçelim.
- **Üretilen Çıktı Özeti:** `CameraPuzzle.Domain`, `Application`, `Infrastructure`, `API`, `Tests` katmanları; EF Core migration/seed verileri; React Three Fiber 3D sahneleri, `HudOverlay`, `PolaroidModal` ve Frustum+Raycast parça algılama sistemi oluşturuldu.
- **Manuel Müdahale:**
  - `frontend/src/api/client.ts` içindeki `API_BASE` adresi Backend'in çalıştığı `http://localhost:5251/api` portuna göre düzeltildi.
  - Kayıt ekranı ve giriş akışı `SeedData` hesaplarıyla (`admin@camerapuzzle.local`, `player@camerapuzzle.local`) test edildi.

### 4. 3D Tamir Masası, Çizgi Roman Hikâyesi, Cel-Shading ve İlerleme Sıfırlama
- **Prompt:**
  > Sadece 5 haritanın 3D çevre ve arka planını detaylandır; oyuncunun yanında 5 parçalık 3D Tamir Masası ve tak-çıkar etkileşimi ekle; Web Audio API ile ses efektleri ekle; giriş ve final için çoklu panelli çizgi roman hikâyesi ve Harita Seçimi ekranına "Baştan Başla (Sıfırla)" (`POST /api/progress/reset`) özelliği ekle; tüm sahneleri Cel-Shaded / Çizgi Roman tarzına dönüştür.
- **Üretilen Çıktı Özeti:** `MapEnvironments.tsx`, `RepairTable.tsx`, `CameraPartModels.tsx`, `ComicStoryModal.tsx`, `soundEffects.ts`, `toonMaterials.ts` ve `POST /api/progress/reset` + `ProgressServiceTests.cs` eklendi.
- **Manuel Müdahale:**
  - `frontend/public/comic/` klasöründeki eksik giriş görselleri (`intro-1.jpg`, `intro-2.jpg`, `intro-4.jpg`) üretilip yerleştirildi.
  - `frontend/src/index.css` ve `App.tsx` içindeki `overflow: hidden` / `touch-action: none` kilitleri kaldırılarak masaüstü ve mobilde menü sayfalarının kaydırılabilmesi sağlandı.

### 5. 10 Atmosferik Dünya, Elde Polaroid Kamera, Köyler, Koleksiyonlar ve Mobil İyileştirmeler
- **Prompt:**
  > 10 farklı atmosferik low-poly 3D harita, kilitli Dünya Haritası ekranı, her haritada gizli farklı 3D koleksiyon eşyaları ve Koleksiyon Çantası, elde sallanan eski Polaroid kamera, köy evleri ile yürüyen/sohbet eden köylüler, şehirde uzaktan geçen arabalar, her haritaya özel müzik, yürüme/su/gerçek Polaroid deklanşör sesi, Ayarlar menüsü (müzik, SFX, FOV, buton boyutu) ve mobil yatay joystick/döndürme düzeltmelerini uygula.
- **Üretilen Çıktı Özeti:** `CollectibleItem` / `UserCollectible` varlıkları ve `AddCollectiblesAndTenMaps` migration'ı, `HeldPolaroidCamera.tsx`, `VillageAndNpcs.tsx`, `WorldMapScreen.tsx`, `SettingsModal.tsx`, `CollectiblesModal.tsx`, `MobileJoystick.tsx` ve `Bloom` post-processing eklendi.
- **Manuel Müdahale:**
  - `AuthDtos.cs` içindeki `record` parametrelerinde `[property: ...]` yerine doğrudan `[Required]` kullanılarak ASP.NET Core doğrulama hatası giderildi.
  - `frontend/vercel.json` eklenerek Vercel üretim derleme ve SPA yönlendirme ayarları sabitlendi.
  - Gerçek Polaroid ses dosyası (`shutter.mp3`) ve masaüstü/mobil ekran görüntüleri (`assets/`) manuel olarak doğrulandı.

