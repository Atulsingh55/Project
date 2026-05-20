```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string department
        string email
        string face_encoding_path "Path to .npy file"
        datetime created_at
    }

    ATTENDANCE {
        int id PK
        int user_id FK
        date date
        time time
        string status "Default: Present"
    }

    USERS ||--o{ ATTENDANCE : "has many"
```
