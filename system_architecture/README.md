# AttendX: System Architecture & Technical Blueprint

This document details the system architecture, component integrations, biometric workflows, and software stack powering **AttendX**—a hybrid biometric attendance application.

---

## 🏗️ System Architecture Model

AttendX is built using a **decoupled Client-Server pattern** that interfaces with a persistent SQL Database and a NumPy Vector Storage layer. It serves two distinct frontend client environments via a unified Python Flask Backend:

```mermaid
graph TD
    %% Frontend Clients
    subgraph ClientLayer ["1. CLIENT & INTERFACE LAYER"]
        WebDash["Web Dashboard (React + Vite SPA)<br/>· Socket.io Client (5 FPS Streaming)<br/>· Recharts Visual Analytics<br/>· TailwindCSS UI / Framer Motion"]
        Desktop["Desktop GUI Client (CustomTkinter)<br/>· Thread-Safe Local Webcam Feed<br/>· Local Face Recognition Engine<br/>· Scoped SQL Connections"]
    end

    %% Backend Server
    subgraph API_Layer ["2. API & SERVER LOGIC LAYER"]
        API["Flask REST Backend & SocketIO Server<br/>· Handles Authentication<br/>· Admin CRUD / System Stats<br/>· Real-Time Video Sockets"]
        SecUtil["Security Manager<br/>· Argon2 Pass Hasher (KDF)"]
        TimeUtil["Time Manager<br/>· Asia/Kolkata (IST) Coordinator"]
        EmailUtil["SMTP Email System<br/>· TLS/SSL Notification Server"]
        Logger["Central Logger<br/>· Logs/app.log Streamer"]
    end

    %% Neural Engine
    subgraph BiometricLayer ["3. NEURAL FACE RECOGNITION LAYER"]
        Detect["Face Detector<br/>· OpenCV Haar Cascades"]
        Encode["Vector Encoder<br/>· dlib 128D Deep CNN Vector Generator"]
        Match["Euclidean Distance Matcher<br/>· Threshold Calculation (< 0.6)"]
    end

    %% Data Layer
    subgraph DataStore ["4. DATA PERSISTENCE LAYER"]
        DB[("SQLite Database<br/>· SQLAlchemy ORM persistence")]
        NPY[("NumPy Storage (.npy)<br/>· Registered 128D Averaged Vectors")]
        JPG[("Profile Portraits (.jpg)<br/>· Captured Face Portraits")]
    end

    %% Flows
    WebDash <-->|WebSocket JSON / REST| API
    Desktop -->|Local SQL Transactions| DB
    Desktop -->|Webcam Capture| BiometricLayer
    API <-->|SocketIO video_frame / results| BiometricLayer
    API <-->|SQL Transaction Scopes| DB
    BiometricLayer <-->|Load / Save Encodings| NPY
    BiometricLayer <-->|Write Portrait Images| JPG
    API -->|Sends Email Alerts| EmailUtil
    API -->|Validates Hashed Hashes| SecUtil
    API -->|Queries IST Date/Time| TimeUtil
```

---

## 🛠️ Complete Technology & Framework Stack

### 💻 1. Frontend Web Client (AttendX Dashboard)
*   **React 18**: Frontend SPA (Single Page Application) framework providing virtual DOM diffing for extremely fast layout render cycles.
*   **Vite**: Next-generation frontend toolchain. Bundles Javascript, Tailwind CSS, and asset imports using Rollup under the hood. Features super-fast Hot Module Replacement (HMR) during developer updates.
*   **TailwindCSS + PostCSS**: Configures clean, utility-first design styles. Employs translucent glassmorphism components with heavy `backdrop-filter: blur(16px)` layers and thin, glowing borders.
*   **Framer Motion**: Coordinates fluid transition animations, sliding navigation panels, custom page-switching motions, and alert modal blurs.
*   **Socket.io Client**: Real-time duplex communication client that establishes persistent WebSockets. Streams canvas frames to the Flask server at 5 FPS and receives bounding-box drawing parameters.
*   **React Webcam**: Hooks directly into native WebRTC browser APIs to render local webcam streams and grab high-quality base64 frames.
*   **Recharts**: SVG-based charting library used to generate the interactive attendance metrics area charts.
*   **Lucide React**: Vector-based outline icons matching the system design.

### 🖥️ 2. Frontend Desktop Client
*   **CustomTkinter**: A wrapper for Python's standard `tkinter` UI toolkit, updating raw windows with dark/light themes and modern widget designs.
*   **OpenCV (cv2)**: Opens local system webcam channels, configures resolutions, reads camera buffers, and draws canvas text overlays in real-time.
*   **PIL (Pillow)**: Translates raw OpenCV numpy-array image frames into structured Tkinter-compatible formats.

### 🐍 3. Backend & API Services
*   **Flask**: Lightweight WSGI web application framework. Coordinates admin session checks, CRUD APIs, database updates, and asset routes.
*   **Flask-SocketIO**: Seamless integration of WebSockets into the Flask ecosystem. Coordinates parallel packet streams on the `video_frame` endpoint.
*   **Argon2-cffi**: Integrates the state-of-the-art **Argon2** Key Derivation Function. Provides security against hardware-accelerated dictionary and rainbow table attacks.
*   **Pytz**: Timezone library configuring date-time variables strictly to `Asia/Kolkata` (Indian Standard Time - IST). Ensures consistency when tracking employee check-ins across differing local server times.
*   **Smtplib + MIMEText**: Native SMTP configurations handling TLS handshakes to dispatch automated alerts.

### 🧠 4. Machine Learning & Biometrics Engine
*   **OpenCV (Haar Cascades)**: Deploys `haarcascade_frontalface_default.xml` classifiers to detect the presence of human faces in frames.
*   **dlib**: Deep Learning toolkit containing ResNet neural networks trained on millions of face images. Maps facial features to a high-accuracy, 128-dimensional floating-point vector space.
*   **face_recognition**: Python API wrapper built on top of dlib, simplifying face detection, landmark mapping, and vector calculations.
*   **NumPy**: Highly optimized mathematical arrays. Used to compute biometric parameters:
    *   *Vector Averaging*: Calculates `numpy.mean()` across a list of captured registration vectors to output a single, robust mathematical profile.
    *   *Serialization*: Saves mathematical arrays as local binary `.npy` files.

### 🗄️ 5. Persistence Database Layer
*   **SQLite**: Serverless, self-contained SQL database engine. Runs database tables locally inside `database/attendance.db` without separate server processes.
*   **SQLAlchemy ORM**: Object Relational Mapper that translates Python database classes (`User`, `Admin`, `Attendance`) into underlying SQL statements. Automatically seeds schemas, cascades deletions, and handles query filters.

---

## 🔄 Biometric Data Flow Pipelines

### Pipeline A: The Facial Registration Process
```
[Webcam Feed] ──> [Capture 30 Frames (100ms intervals)]
                        │
                        ▼
            [Convert OpenCV BGR to RGB]
                        │
                        ▼
         [dlib Neural Net Feature Mapping] ──> [Generate 128D Encodings]
                        │
                        ▼
         [numpy.mean() vector calculation] (Averages out light noise and shadow angles)
                        │
                        ▼
            [Save Vector as .npy Binary] (models/encodings/{id}_encoding.npy)
                        │
                        ▼
          [Write Captured Face portrait] (models/profiles/{id}_profile.jpg)
                        │
                        ▼
          [Insert User row in SQLite DB] ──> [API calls reload_encodings()]
```

### Pipeline B: The Real-Time WebSocket Attendance Process
```
[Browser Webcam] ────> [react-webcam captures frame]
                              │
                              ▼ (Every 200ms)
                       [SocketIO client.emit('video_frame')] (Base64 JPEG)
                              │
                              ▼
                       [Flask backend decodes base64 string]
                              │
                              ▼
                       [Downscale frame to 25%] (Increases FPS by 400%)
                              │
                              ▼
                       [get_face_encodings()] (Extracts active vector parameters)
                              │
                              ▼
                       [recognize_faces()] (Compares active vector with loaded cache)
                              │
         ┌────────────────────┴────────────────────┐
         ▼ (Euclidean distance < 0.6)              ▼ (Euclidean distance >= 0.6)
   [MATCH DETECTED]                          [UNKNOWN DETECTED]
         │                                         │
         ▼                                         ▼
   [Query DB for existing check-in today]     [Do not log attendance]
         ├────────────────────┐                    │
         ▼ (Not marked today) ▼ (Already marked)   │
   [Save attendance row]  [Skip database log]      │
         │                    │                    │
         ▼                    ▼                    ▼
   [SocketIO.emit('attendance_success')]     [SocketIO.emit('face_results')]
   (Emits user name, database ID, and          (Emits bounding-box coordinates
    real-time bounding-box coordinates)       with name labeled as 'Unknown')
```

---

## ⚡ Thread Safety, Performance & Memory Optimization

*   **Memory Cached Biometric Encodings**: Rather than executing resource-heavy disk I/O queries to load NumPy `.npy` files for every live webcam frame, the backend loads all registered user encodings into memory during application startup (`known_encodings` and `known_user_ids`). When administrators register or delete users, the backend invokes `reload_encodings()` to update this cache, ensuring immediate updates without disk performance degradation.
*   **Scoped Database Sessions**: In `backend/utils/db.py`, database sessions are generated via SQLAlchemy `scoped_session()`. This ensures that each concurrent thread (e.g., simultaneous SocketIO frames, API admin updates, and REST requests) gets a thread-safe database transaction. Connections are closed within `try-finally` blocks, preventing SQLite database locks.
*   **Frame Downscaling Optimization**: Processing high-definition images significantly degrades computer vision performance. AttendX downsizes live webcam images by 75% (`fx=0.25, fy=0.25`) before extracting landmarks and biometric vectors. Bounding-box coordinates are scaled back up (`* 4`) before being sent to the browser. This optimization provides a 4x improvement in frames-per-second (FPS) processing.
