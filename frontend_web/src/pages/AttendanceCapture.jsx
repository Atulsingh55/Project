import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanFace, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import Webcam from 'react-webcam';
import { io } from 'socket.io-client';

const SOCKET_URL = "http://127.0.0.1:5000";

export default function AttendanceCapture() {
  const [status, setStatus] = useState('idle'); // idle, scanning, success, error
  const [detectedUser, setDetectedUser] = useState(null);
  const [faces, setFaces] = useState([]);
  const webcamRef = useRef(null);
  const socketRef = useRef(null);
  const [stats, setStats] = useState({ scans: 0, matches: 0 });

  useEffect(() => {
    // Initialize Socket
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      console.log('Connected to AI Bridge');
      setStatus('scanning');
    });

    socketRef.current.on('face_results', (data) => {
      setFaces(data.faces);
    });

    socketRef.current.on('attendance_success', (data) => {
      setDetectedUser(data.name);
      setStatus('success');
      setStats(prev => ({ ...prev, matches: prev.matches + 1 }));
      
      // Return to scanning after 3 seconds
      setTimeout(() => {
        setStatus('scanning');
        setDetectedUser(null);
      }, 3000);
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // Send frames to server
  useEffect(() => {
    if (status !== 'scanning') return;

    const interval = setInterval(() => {
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          socketRef.current.emit('video_frame', imageSrc);
          setStats(prev => ({ ...prev, scans: prev.scans + 1 }));
        }
      }
    }, 200); // 5 FPS for processing

    return () => clearInterval(interval);
  }, [status]);

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-textPrimary uppercase tracking-tighter">AI Biometric Scanner</h2>
          <p className="text-white/50 text-sm">Real-time neural face recognition active</p>
        </div>
        <div className="flex space-x-4">
          <div className="glass-card px-4 py-2 flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-primary animate-spin" />
            <span className="text-xs font-mono text-white/70">Scans: {stats.scans}</span>
          </div>
          <div className="glass-card px-4 py-2 flex items-center space-x-2 border-success/30">
            <CheckCircle2 className="w-4 h-4 text-success" />
            <span className="text-xs font-mono text-white/70">Matches: {stats.matches}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Scanner Feed */}
        <div className="flex-1 glass-card relative overflow-hidden group border-white/5">
          {/* Webcam */}
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            className="w-full h-full object-cover grayscale opacity-80"
            videoConstraints={{ width: 1280, height: 720, facingMode: "user" }}
          />

          {/* Face Overlays */}
          <div className="absolute inset-0 pointer-events-none">
            {faces.map((face, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute border-2 border-primary shadow-[0_0_15px_rgba(59,130,246,0.5)] rounded-lg"
                style={{
                  top: `${(face.top / 720) * 100}%`,
                  left: `${(face.left / 1280) * 100}%`,
                  width: `${((face.right - face.left) / 1280) * 100}%`,
                  height: `${((face.bottom - face.top) / 720) * 100}%`,
                }}
              >
                <div className="absolute -top-8 left-0 bg-primary text-white text-[10px] px-2 py-1 rounded font-mono uppercase">
                  {face.name}
                </div>
                {/* Corner markers */}
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-white"></div>
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-white"></div>
                <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-white"></div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-white"></div>
              </motion.div>
            ))}
          </div>

          {/* Scanning Animation */}
          {status === 'scanning' && (
            <motion.div 
              animate={{ y: [0, 600, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_20px_#3B82F6]"
            />
          )}

          {/* Result Overlay */}
          <AnimatePresence>
            {status === 'success' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-success/20 backdrop-blur-sm flex items-center justify-center z-20"
              >
                <motion.div 
                  initial={{ scale: 0.8, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="bg-background/90 border border-success/30 p-8 rounded-3xl flex flex-col items-center space-y-4 shadow-2xl"
                >
                  <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-12 h-12 text-success" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white">Match Found</h3>
                    <p className="text-success font-mono mt-1 text-lg">{detectedUser}</p>
                    <p className="text-white/40 text-sm mt-2">Attendance marked successfully</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar Info */}
        <div className="w-80 flex flex-col space-y-6">
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest">Scanner Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60 font-mono">Neural Engine</span>
                <span className="text-success flex items-center space-x-2">
                  <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
                  <span>Active</span>
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60 font-mono">FPS</span>
                <span className="text-white font-mono">5.0</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/60 font-mono">Threshold</span>
                <span className="text-white font-mono">0.6</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 flex-1 flex flex-col">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Instructions</h3>
            <div className="space-y-4 text-sm text-white/70">
              <div className="flex space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs">1</div>
                <p>Ensure your face is clearly visible and well-lit.</p>
              </div>
              <div className="flex space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs">2</div>
                <p>Position yourself within the scanner frame.</p>
              </div>
              <div className="flex space-x-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-xs">3</div>
                <p>Wait for the neural engine to match your profile.</p>
              </div>
            </div>
            
            <div className="mt-auto pt-6 border-t border-white/5">
              <p className="text-[10px] text-white/30 font-mono leading-relaxed">
                SECURE SCANNING SYSTEM V2.4<br/>
                AES-256 ENCRYPTED FEED<br/>
                AUTHORIZED PERSONNEL ONLY
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
