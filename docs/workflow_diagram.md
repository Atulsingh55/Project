```mermaid
flowchart TD
    A[Start Application] --> B{Select Action}
    
    B -->|Register| C[Enter Details]
    C --> D[Open Webcam]
    D --> E[Capture Frames]
    E --> F[Extract Face Encodings]
    F --> G[Save to DB & .npy File]
    
    B -->|Attendance| H[Open Webcam]
    H --> I[Load Encodings from DB]
    I --> J[Capture Frame]
    J --> K[Detect Faces]
    K --> L{Match Found?}
    L -->|Yes| M[Check if already marked today]
    M -->|No| N[Mark Attendance in DB]
    M -->|Yes| J
    L -->|No| J
    
    B -->|View Records| O[Query Database]
    O --> P[Display in Table]
    
    B -->|Admin| Q[Admin Dashboard]
    Q --> R[Export to CSV]
```
