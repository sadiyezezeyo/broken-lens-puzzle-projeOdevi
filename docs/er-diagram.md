# Veritabanı Varlık-İlişki (ER) Diyagramı

```mermaid
erDiagram
    AspNetUsers {
        string Id PK
        string UserName
        string Email
        string PasswordHash
    }

    Maps {
        int Id PK
        int OrderIndex
        string Name
        string Description
        int RequiredAbility
        int UnlockedAbility
    }

    CameraParts {
        int Id PK
        int MapId FK
        string Name
        string Description
        float TargetX
        float TargetY
        float TargetZ
    }

    PlayerProgresses {
        int Id PK
        string UserId FK
        int MapId FK
        bool IsCompleted
        int Score
        double CompletionSeconds
        datetime UpdatedAtUtc
    }

    PhotoLogs {
        int Id PK
        string UserId FK
        int MapId FK
        string NodeName
        int ActiveAbility
        bool IsPartDetected
        datetime CapturedAtUtc
    }

    CollectibleItems {
        int Id PK
        int MapId FK
        string Name
        string Description
        string Category
        string IconKey
        float PosX
        float PosY
        float PosZ
    }

    UserCollectibles {
        int Id PK
        string UserId FK
        int CollectibleItemId FK
        datetime FoundAtUtc
    }

    Maps ||--o{ CameraParts : "contains"
    Maps ||--o{ PlayerProgresses : "tracks"
    Maps ||--o{ PhotoLogs : "records"
    Maps ||--o{ CollectibleItems : "hides"
    CollectibleItems ||--o{ UserCollectibles : "collected_as"
    AspNetUsers ||--o{ PlayerProgresses : "has"
    AspNetUsers ||--o{ PhotoLogs : "captures"
    AspNetUsers ||--o{ UserCollectibles : "owns"
```
