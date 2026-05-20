# AttendX: Smart Automated Attendance System with Neural Face Recognition

Welcome to **AttendX**, a dual-interface (Desktop GUI and Web Dashboard) automated attendance system built with computer vision and machine learning. This system integrates real-time face detection, deep-learning-based facial encoding extraction, local vector database synchronization, and a modern reactive dashboard to automate attendance tracking.

---

## 🏗️ System Architecture & Workflow

The system is designed with a hybrid micro-architecture where both a **Desktop CustomTkinter client** and a **React Vite Web Dashboard** communicate with a **Flask API / SocketIO server** back-ended by a robust **SQLite database via SQLAlchemy ORM**.

```mermaid
graph TD
    %% Frontend Clients
    subgraph Clients ["Frontend Interfaces"]
        Desktop["Desktop App (CustomTkinter)<br/>frontend/gui.py"]
        WebDash["Web Dashboard (React + Vite)<br/>frontend_web/"]
    end

    %% Backend Server
    subgraph Backend ["Python Backend Server (Flask)"]
        API["REST API & SocketIO Bridge<br/>backend/api.py"]
        TimeUtil["Time Management (IST)<br/>backend/utils/time_utils.py"]
        SecUtil["Security Manager (Argon2)<br/>backend/utils/security.py"]
        MailUtil["Email Notification System<br/>backend/utils/emailer.py"]
    end

    %% Face Recognition Engine
    subgraph AI_Engine ["Biometric Face Recognition Engine"]
        Detect["Face Detector (OpenCV)<br/>utils/face_recognition/detect.py"]
        Encode["Vector Encoder (dlib)<br/>utils/face_recognition/encode.py"]
        Match["Matcher (dlib Euclidean)<br/>utils/face_recognition/recognize.py"]
    end

    %% Data Layer
    subgraph DataStore ["Persistence & Vector Storage"]
        DB[("SQLite Database<br/>database/attendance.db")]
        NPY[("NumPy Encodings (.npy)<br/>models/encodings/")]
        JPG[("Profile Images (.jpg)<br/>models/profiles/")]
    end

    %% Connections
    Desktop -->|Local DB Access / SQLite| DB
    Desktop -->|Webcam Capture| AI_Engine
    WebDash -->|REST Endpoints / JSON| API
    WebDash -->|WebSocket Video Stream (5 FPS)| API
    API -->|Real-Time Recognition| AI_Engine
    API -->|Read/Write Records| DB
    AI_Engine -->|Save/Load Encodings| NPY
    AI_Engine -->|Save Profile Images| JPG
    API -->|Email Alerts| MailUtil
    API -->|Argon2 Hashing| SecUtil
    API -->|Timezone-Aware Logging| TimeUtil
```

---

## 📂 Comprehensive Directory & File Catalog

Below is an exhaustive listing of every folder and file in this project, explaining what they are and how they function.

### 📁 Root Directory
Files residing in the base directory of the repository control setup, environment seeding, cleanup, and dependency tracking.

*   📄 **[requirements.txt](file:///c:/Users/itsme/OneDrive/Desktop/Project/requirements.txt)**: Contains the list of all Python package dependencies required by the backend, face recognition engine, and desktop client. Key packages include:
    *   `Flask` & `flask-cors` & `Flask-SocketIO`: Powering the backend API and real-time biometric sockets.
    *   `face_recognition` & `dlib` & `opencv-python`: Core computer vision libraries for face detection and 128-dimensional vector encoding extraction.
    *   `SQLAlchemy` & `pytz`: Database mapper and timezone coordinator.
    *   `argon2-cffi`: High-security password hashing.
    *   `pandas`: Handles structured data compilation for CSV reporting.
*   📄 **[seed_db.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/seed_db.py)**: A database initialization and populating script. When executed, it checks if a default admin account (`admin@attendx.com` with password `admin123`) exists and creates one. It also populates the database with 5 dummy employees and generates random attendance logs for the last 7 days to simulate real-world metrics on the dashboard charts.
*   📄 **[cleanup_db.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/cleanup_db.py)**: A maintenance script that safely purges dummy user accounts and their associated logs. It then retrieves all registered real users and generates historical logs (at a random 90% attendance rate with varied morning clock-in times) to give active chart aesthetics on the dashboard using actual database records.
*   📄 **[attendance_log.csv](file:///c:/Users/itsme/OneDrive/Desktop/Project/attendance_log.csv)**: Local spreadsheet export containing exported logs of attendance records including columns for date, time, unique ID, user name, department, email, and biometric status.

---

### 📁 `backend/`
Contains the Python web server, configuration settings, and database utilities that act as the API bridge between the React Web app and the underlying SQLite database.

*   📄 **[backend/api.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/api.py)**: The main entry point for the backend. It spins up a Flask server combined with **Flask-SocketIO** for real-time video processing.
    *   *Features*: Handles administrator authentication (`/api/login`), REST APIs for user CRUD management (`/api/users`), and statistics endpoints (`/api/stats`, `/api/chart-data`, `/api/daily-status`).
    *   *Biometric Sockets*: Listens for the `video_frame` event emitting base64-encoded webcam images from the browser, downsizes the images for optimized CPU/GPU frame rates, invokes the OpenCV/dlib neural engine to identify faces, automatically marks their daily attendance in the SQLite database, and broadcasts dynamic drawing coordinates and matching alerts (`face_results` and `attendance_success`) back to the web user interface.
*   📄 **[backend/config.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/config.py)**: Manages all project configuration values. It loads local environment variables from an optional `.env` file. Defines variables such as the secret key for session signatures, the relative path to the SQLite file (`database/attendance.db`), and customizable SMTP SMTP credentials for email dispatching.
*   📄 **[backend/__init__.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/backend/__init__.py)**: Standard initializer defining the `backend` folder as a structured Python package.

#### 📁 `backend/utils/`
A set of robust utilities managing specific backend sub-systems.
*   📄 **[backend/utils/db.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/utils/db.py)**: Manages connections to the database using SQLAlchemy. It creates the database engine with multi-thread compatibility enabled (`check_same_thread=False` for concurrent API and SocketIO calls) and exposes `get_session()` for thread-safe transaction scoped sessions.
*   📄 **[backend/utils/security.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/utils/security.py)**: Integrates modern **Argon2** password hashing utilizing `PasswordHasher` class. Protects credentials for administrative logins against brute-force/rainbow table attacks.
*   📄 **[backend/utils/time_utils.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/utils/time_utils.py)**: Ensures standard timezone alignment. Because the database is running locally, it leverages `pytz` configured for `Asia/Kolkata` (Indian Standard Time - IST) to return uniform date and time records regardless of hardware runtime variables.
*   📄 **[backend/utils/logger.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/utils/logger.py)**: Provides centralized application logging. It creates a console stream handler and a file handler writing detailed timestamps, package origins, and system activities to `logs/app.log`.
*   📄 **[backend/utils/emailer.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/backend/utils/emailer.py)**: Uses Python's native `smtplib` and `MIMEText` libraries to establish TLS SMTP connections. Enables automated email triggers to users when critical biometric events are flagged (e.g. absent notifications or late sign-ins).

---

### 📁 `models/`
Defines the database architecture models and houses biometric files mapping to registered employees.

*   📄 **[models/__init__.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/models/__init__.py)**: Contains declarative SQLAlchemy database schemas:
    *   `User`: Represents registered personnel containing fields like unique ID, name, department, email, date created, and local filesystem paths pointing to their biometric vectors and profile portraits.
    *   `Admin`: Represents authorized dashboard users holding hashed Argon2 credentials.
    *   `Attendance`: Log records logging the relationship to `User`, specific IST date and time stamps, and biometric status (e.g., Present, Late, Absent).
*   📁 **`models/encodings/`**: A vector directory containing NumPy (`.npy`) files. Each file is named `{user_id}_encoding.npy` and stores a pre-computed 128-dimensional floating-point array (facial keypoints) representing the registered user's face.
*   📁 **`models/profiles/`**: Holds portrait files in JPG format (`{user_id}_profile.jpg`) captured during registration. These images are rendered inside the admin user list and attendance log rows to visually confirm successful registrations.

---

### 📁 `utils/face_recognition/`
The core AI-driven computer vision sub-package.

*   📄 **[utils/face_recognition/detect.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/utils/face_recognition/detect.py)**: Handles face coordinate extraction.
    *   `detect_faces_cascade()`: Uses OpenCV's default Haar Cascade classifier to quickly scan a grayscale image and return bounding boxes.
    *   `get_face_encodings()`: Converts input OpenCV frames from BGR to RGB and calls the `face_recognition` library wrapper. This leverages dlib's Deep Learning model to locate faces and return 128-dimensional vector descriptors.
*   📄 **[utils/face_recognition/encode.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/utils/face_recognition/encode.py)**: Biometric database vector manager.
    *   `save_encoding()`: Accepts a list of multiple face encodings captured during registration, averages them using `numpy.mean()` to extract a single robust mathematical profile, writes it to `.npy` binary, and returns the filepath.
    *   `load_encoding()`: Loads a single `.npy` file.
    *   `load_all_encodings()`: Queries all users from the SQLite database, checks for associated `.npy` vectors, loads them into memory as a list, and returns matching user IDs. This avoids reading disk storage during real-time camera streams.
*   📄 **[utils/face_recognition/recognize.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/utils/face_recognition/recognize.py)**: Compares face vectors.
    *   `recognize_faces()`: Compares newly captured face encodings against the memory-cached list of registered encodings. It calculates the Euclidean distance between vectors (tolerance set at `0.6`). The registered face with the minimum distance is identified as the matched user.

---

### 📁 `frontend/`
Houses the lightweight Python Desktop GUI client.

*   📄 **[frontend/gui.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend/gui.py)**: A self-contained Desktop GUI built with **CustomTkinter** for modern operating system style rendering.
    *   *Tabs & Frames*:
        *   `RegisterFrame`: Captures a form for Name, Department, and Email. Activates a local webcam feed, scans 30 frames, extracts at least 5 facial encodings to compile a high-accuracy averaged profile, writes the portrait image and NumPy vector, commits the user record to SQLite, and pings the backend server to reload the encoding cache.
        *   `AttendanceFrame`: Launches a real-time thread-safe webcam feed inside the GUI, runs continuous local face detection and comparison, draws green boxes around recognized faces and red around unknowns, and automatically commits attendance to the SQLite database.
        *   `ViewFrame`: Provides a simple log reader displaying formatted attendance entries.
        *   `AdminFrame`: Contains administrative tab controls to view the user list, delete users along with their cascade attendance logs, view total registration counts, and export logs to `attendance_report.csv` using Pandas.

---

### 📁 `frontend_web/`
A highly aesthetic, premium, responsive web application serving as the official **AttendX Web Dashboard**. It is built using **React (Vite)**, **TailwindCSS** for layout styling, **Lucide React** icons, **Framer Motion** for glassmorphic transitions, and **Socket.io Client** for high-FPS websocket streams.

*   📄 **[frontend_web/package.json](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/package.json)**: Declares React node modules, Vite build scripts, Tailwind configurations, and WebSocket dependencies.
*   📄 **[frontend_web/tailwind.config.js](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/tailwind.config.js)** & **[postcss.config.js](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/postcss.config.js)**: Configures custom responsive design grids, colors, and shadows for the dark glassmorphism system.
*   📄 **[frontend_web/vite.config.js](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/vite.config.js)**: Configures the Vite development server, port mappings, and API proxies.
*   📄 **[frontend_web/index.html](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/index.html)**: Core HTML shell displaying customized headings and loading states.
*   📄 **[frontend_web/src/main.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/main.jsx)**: Bootstraps the React virtual DOM tree.
*   📄 **[frontend_web/src/App.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/App.jsx)**: Coordinates site navigation and route protections. It checks for stored user credentials in `localStorage` to guard private dashboard areas, and wraps layouts in React Router paths.
*   📄 **[frontend_web/src/App.css](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/App.css)** & **[frontend_web/src/index.css](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/index.css)**: Implements custom global styles including blurred background meshes, glowing borders, animations, and glassmorphic card overlays.
*   📄 **[frontend_web/src/layouts/MainLayout.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/layouts/MainLayout.jsx)**: The primary dashboard layout. Defines the structural side navigation drawer, top system status bars showing current administrators, and the reactive workspace container.

#### 📁 `frontend_web/src/pages/`
The individual views of the web dashboard.
*   📄 **[Dashboard.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Dashboard.jsx)**: The main landing page for logged-in administrators. Renders card modules displaying vital stats (e.g., active user counts, attendance rates, late status). Incorporates an interactive visual chart (using `recharts`) showing active attendance comparisons over a rolling 7-day period.
*   📄 **[Login.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Login.jsx)**: A premium glassmorphic authentication page. Collects admin credentials and queries the Flask backend `/api/login` endpoint for Argon2 confirmation before granting authorization tokens.
*   📄 **[AttendanceCapture.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/AttendanceCapture.jsx)**: An **AI Biometric Scanner** page. Uses `react-webcam` to open the local web camera and initiates a 5-FPS WebSocket loop emitting frame screenshots to the backend via `socket.io-client`. Overlays dynamic SVG/HTML bounding boxes and user labels on the camera feed in real-time, and fires animated green blur transitions when attendance is successfully saved.
*   📄 **[Attendance.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Attendance.jsx)**: A detailed log interface listing all historical clock-ins, displaying profile portraits, date and time details, and search/filter filters.
*   📄 **[Users.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Users.jsx)**: Provides complete employee management. Administrators can add new users by capturing webcam frames through the browser, edit user details (Name, Email, Department), or delete users entirely (which triggers a cascade deletion of their corresponding face vectors and logs).
*   📄 **[Devices.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Devices.jsx)**: Hardware settings console. Monitors camera feeds and connection states of biometric capture hardware.
*   📄 **[Alerts.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Alerts.jsx)**: Notifications center. Monitors biometric violations (e.g., unrecognized face detections, off-hour breaches) and manages administrative alert rules.
*   📄 **[Reports.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Reports.jsx)**: A dedicated analytics export panel allowing logs compilation and CSV exports.
*   📄 **[Profile.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Profile.jsx)**: Displays current admin profile metadata, dates of creation, and system privilege tiers.
*   📄 **[Settings.jsx](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/src/pages/Settings.jsx)**: System settings panel allowing the configuration of standard work shift hours, biometric thresholds, and options to manually trigger database back-ups.

---

### 📁 Other Folders
*   📁 **`database/`**: Dedicated folder storing `attendance.db` (the SQLite instance containing active tables) and automated copies like `attendance.db.bak` generated to safeguard against corruption.
*   📁 **`docs/`**: Holds conceptual documents including ER schemas in Mermaid (**[ER_diagram.md](file:///c:/Users/itsme/OneDrive/Desktop/Project/docs/ER_diagram.md)**), system flow charts, and architectural write-ups.
*   📁 **`logs/`**: Self-generating directory storing **[app.log](file:///c:/Users/itsme/OneDrive/Desktop/Project/logs/app.log)** which details runtime exceptions, database commits, and backend operations.
*   📁 **`tests/`**: Contains automated scripts like **[test_backend.py](file:///c:/Users/itsme/OneDrive/Desktop/Project/tests/test_backend.py)** which use unittest/pytest libraries to validate API routing and registration endpoints.

---

## 🚀 Step-by-Step Setup & Operations

### 1. Requirements & System Dependencies
Because the core `face_recognition` and `dlib` libraries compile native C++ binaries, ensure your operating system has standard compiler toolchains:
*   **Windows**: Download and install **Visual Studio Build Tools**, checking the "Desktop development with C++" workload during setup. Also, ensure **CMake** is installed and added to your system environment PATH.
*   **Python**: Version **3.9 to 3.11** is recommended for pre-compiled dlib support.

### 2. Environment Installation
Open your terminal inside the root project directory:
```bash
# 1. Create a Python Virtual Environment
python -m venv venv

# 2. Activate the Virtual Environment
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
source venv/bin/activate

# 3. Install Package Requirements
pip install -r requirements.txt
```

### 3. Database Seeding
Initialize the SQLite database schema and generate mock active records for development:
```bash
python seed_db.py
```

### 4. Running the Backend Server
Start the Flask API and WebSocket server:
```bash
python backend/api.py
```
The server will boot on `http://127.0.0.1:5000`.

### 5. Running the Desktop Application
In a separate terminal (with virtual environment activated):
```bash
python frontend/gui.py
```

### 6. Booting the React Web App
Open another terminal in the web directory to install assets and start Vite:
```bash
# Navigate to web dashboard folder
cd frontend_web

# Install package dependencies
npm install

# Launch Vite development server
npm run dev
```
Open your browser at the displayed local URL (typically `http://localhost:5173`) and sign in using:
*   **Email**: `admin@attendx.com`
*   **Password**: `admin123`

---

## 🔒 Security & Data Integrity

1.  **Biometric Vector Averages**: Instead of saving a single noisy webcam photo, AttendX captures a stream of frames, generates a vector array for each, and averages the parameters. This removes variable light noise or shadow angles, resulting in high biometric stability.
2.  **Argon2 Key Derivation**: High-security salting and hashing protect administrator profiles, blocking credential theft.
3.  **Scoped Database Transactions**: Every REST API call and Socket connection handles query execution inside scoped transactional try-finally loops, ensuring connections are closed and avoiding SQLite database locks.
