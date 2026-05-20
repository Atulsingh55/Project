# AttendX: Premium Web Dashboard (React + Vite)

This is the official web-based client interface for **AttendX**, a smart biometrics platform that manages and registers personnel, tracks real-time biometrics via a high-FPS socket-connected browser webcam, and renders live, reactive administrative dashboards. 

It is designed with a premium, sleek **dark glassmorphic UI system** utilizing translucent containers, neon borders, and fluid animations.

---

## 🚀 Key Features

*   **Secure Admin Login**: Protects private administrative pages with token-based access and an Argon2 password-protected login screen.
*   **AI Biometric Scanner**: Opens the user's browser webcam to stream frames to the backend at 5 FPS using Socket.IO. Instantly overlays dynamic, animative neural framing corners and matched user labels over the active canvas.
*   **Dynamic Visual Analytics**: Displays active database states (Total Users, Present Today, Absent, Attendance Rate) on custom dashboard cards. Generates rolling 7-day historical comparisons using interactive Area charts.
*   **Employee Database (CRUD)**: Permits adding, editing, searching, and deleting registered employees—triggering cascade deletions of local NumPy files and historical logs.
*   **Live Attendance Logs**: Formats comprehensive records with actual face-capture portraits, employee details, and exact timezone-aware time stamps.
*   **Hardware and Settings Control**: Exposes options to set work shift constraints (start time, grace periods), control backup databases, and audit connected capture devices.

---

## 🛠️ Technology Stack

The web dashboard is built using modern frontend technologies optimized for performance, modularity, and high-quality design:

*   **Core**: [React 18](https://react.dev/) + [Vite](https://vite.dev/) (extreme speed HMR bundler)
*   **Styling**: [TailwindCSS](https://tailwindcss.com/) + [PostCSS](https://postcss.org/) for a responsive, modular layout
*   **Animations**: [Framer Motion](https://www.framer.com/motion/) for smooth glassmorphic page transitions, menu drawer glides, and modal blurs
*   **Websockets**: [Socket.io Client](https://socket.io/docs/v4/client-api/) for duplex streaming of base64 video frames
*   **Media**: [React Webcam](https://www.npmjs.com/package/react-webcam) for high-performance canvas snapshotting
*   **Charts**: [Recharts](https://recharts.org/) for fluid, SVG-rendered analytical tracking
*   **Icons**: [Lucide React](https://lucide.dev/) for clean, customizable outline vector indicators

---

## 📂 Folder Architecture

Inside `frontend_web/`, the source code is organized as follows:

```
frontend_web/
├── public/                 # Static assets
│   ├── favicon.svg         # Tab shortcut icon
│   ├── icons.svg           # Sprite vector configurations
│   └── logo.png            # Main AttendX branded symbol
├── src/
│   ├── assets/             # Bundled SVG / PNG assets
│   ├── layouts/
│   │   └── MainLayout.jsx  # Page wrappers including sidebar menus & active top bars
│   ├── pages/              # Primary dashboard views
│   │   ├── Dashboard.jsx   # Metrics widgets and Recharts analytics graph
│   │   ├── Login.jsx       # Secured login entry page
│   │   ├── AttendanceCapture.jsx # The webcam face scanner overlaying SocketIO results
│   │   ├── Attendance.jsx  # Logs log rows displaying profile photos
│   │   ├── Users.jsx       # Employee profiles management with CRUD edit forms
│   │   ├── Devices.jsx     # Monitors live active hardware capture feeds
│   │   ├── Alerts.jsx      # Notifications log showing biometric anomalies
│   │   ├── Reports.jsx     # Export tools compilable to local spreadsheets
│   │   ├── Profile.jsx     # Details admin account credentials
│   │   └── Settings.jsx    # Configures shift parameters and database backups
│   ├── App.css             # Glassmorphism tokens and customized glows
│   ├── App.jsx             # React router definitions and route session guards
│   ├── index.css           # Global Tailwind declarations
│   └── main.jsx            # Entry point initializing the React DOM tree
├── eslint.config.js        # ESLint modular rules
├── package.json            # NPM scripts, metadata, and dependencies
├── postcss.config.js       # CSS pipeline extensions
├── tailwind.config.js      # Layout customization metrics
└── vite.config.js          # Core Vite bundler config (includes Flask reverse proxies)
```

---

## ⚙️ How to Run & Configure

### 1. Prerequisite Installations
Ensure you have **Node.js** installed on your workstation (Version `18.0.0` or higher is recommended).

### 2. Startup Commands
Open your command terminal inside the `frontend_web/` directory:

```bash
# 1. Install all required Node modules
npm install

# 2. Spin up the Vite development server
npm run dev
```

By default, Vite will host the hot-reloading dashboard at **`http://localhost:5173/`**.

### 3. API Proxy Binding
To prevent Cross-Origin Resource Sharing (CORS) errors during local development, the **[vite.config.js](file:///c:/Users/itsme/OneDrive/Desktop/Project/frontend_web/vite.config.js)** is configured with a reverse-proxy routing all client calls starting with `/api` to the backend server:

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:5000',
      changeOrigin: true,
      secure: false,
    }
  }
}
```

*Ensure your Flask Python server is running on **`http://127.0.0.1:5000`** so database requests execute successfully!*

### 4. Admin Sign-In Credentials
Once the dashboard opens, sign in using the system database administrator profile:
*   **Email Address**: `admin@attendx.com`
*   **Secret Password**: `admin123`

---

## ✨ Design Guidelines & Aesthetic Tokens

The frontend style matches standard premium web practices, utilizing:
*   **Primary Accent**: `#3B82F6` (Electric Blue)
*   **Success Accent**: `#10B981` (Emerald Green)
*   **Background Base**: A dark composite backdrop with radial purple/blue color spots.
*   **Glassmorphic Cards**: `backdrop-filter: blur(16px)` combined with thin, semi-transparent borders (`border: 1px solid rgba(255, 255, 255, 0.05)`) to construct floating, glossy panels that blend seamlessly into the animated backgrounds.
