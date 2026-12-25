# AGENTS.md — Kamera Tamiri ve Perspektif Bulmaca Oyunu

Bu depo, Viewfinder oyunundan esinlenen, masaüstü ve mobilde çalışan 3D **"Kamera Tamiri ve Perspektif Bulmaca Oyunu"** projesidir.

## Proje Özeti
- **Oyun Döngüsü:** Oyuncu, kaza sonucu 5 haritaya dağılan kamera parçalarını eski bir kamerayla bulmaya çalışır. Yürüme (WASD) yoktur; sabit ışınlanma noktaları arasında geçiş yapılır, fare/dokunmatik sürükleme ile etrafa bakılır ve tek tuşla fotoğraf çekilir.
- **5 Harita & Kamera Yetenekleri:**
  1. Harita 1: Temel Odak
  2. Harita 2: Zoom (Telefoto)
  3. Harita 3: Flaş (Karanlık aydınlatma)
  4. Harita 4: X-Ray / Filtre (Gizli katman)
  5. Harita 5: Anamorfik Perspektif Hizalama
- **Backend:** .NET Clean Architecture RESTful API (`Domain`, `Application`, `Infrastructure`, `API`, `Tests`) + EF Core Code-First (SQLite) + ASP.NET Core Identity (`Admin` / `User`, JWT Bearer) + Swagger/OpenAPI + xUnit.
- **Frontend:** React + Three.js (React Three Fiber) + Tailwind CSS.

## Çoklu Ajan Yapısı (`.agents/agents/`)
1. `camera-puzzle-director.md` — **Yönetici Ajan:** Görev dağılımını, katmanlar arası uyumu ve 100 puanlık ödev yönergesi ilerleyişini koordine eder.
2. `dotnet-clean-architect.md` — **Backend Uzman Ajanı:** Clean Architecture, EF Core SQLite, Identity JWT, Swagger ve xUnit testlerini geliştirir.
3. `r3f-perspective-engineer.md` — **3D & Frontend Uzman Ajanı:** React Three Fiber sahnelerini, 5 harita mekaniğini, Frustum+Raycast algılamayı ve mobil/masaüstü kontrolleri geliştirir.
4. `rubric-qa-auditor.md` — **Salt Okunur Denetim Ajanı:** Kod yazmaz; yalnızca mimari kuralları, güvenlik/yetki sınırlarını, test kapsamını ve 100 puanlık kriterleri denetler.

## Yetenekler (`.agents/skills/`) & Kurallar (`.agents/rules/`)
- Tüm geliştirme süreçlerinde `.agents/rules/` altındaki 5 kurala uyulur.
- İlgili görevlerde `.agents/skills/` altındaki 5 uzmanlık becerisi referans alınır.
