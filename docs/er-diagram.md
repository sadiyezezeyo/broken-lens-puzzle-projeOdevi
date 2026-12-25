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

    Maps ||--o{ CameraParts : "contains"
    Maps ||--o{ PlayerProgresses : "tracks"
    Maps ||--o{ PhotoLogs : "records"
    AspNetUsers ||--o{ PlayerProgresses : "has"
    AspNetUsers ||--o{ PhotoLogs : "captures"
```
