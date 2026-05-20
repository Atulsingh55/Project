import { motion } from 'framer-motion';
import { Camera, CheckCircle, Settings, Shield, RefreshCw, Cpu, Activity } from 'lucide-react';

export default function Devices() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">System Devices</h1>
        <p className="text-white/50 mt-1">Hardware and camera network status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 overflow-hidden relative">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-success/20 text-success">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Main Entrance Camera</h3>
                  <p className="text-xs text-white/40">Integrated Webcam • 1920x1080</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-[10px] font-bold text-success uppercase">Active</span>
              </div>
            </div>
            
            <div className="aspect-video rounded-xl bg-black/40 border border-white/5 flex items-center justify-center group overflow-hidden relative">
               <Camera className="w-12 h-12 text-white/5 group-hover:scale-110 transition-transform duration-500" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                  <div className="flex items-center space-x-2 text-white/80 text-xs font-mono">
                    <Activity className="w-3 h-3 text-success" />
                    <span>FEED_ID: 001 • FPS: 30 • LATENCY: 12ms</span>
                  </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="glass-card p-6">
                <h4 className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4">Storage Status</h4>
                <div className="flex items-end justify-between">
                   <div>
                      <p className="text-2xl font-bold text-white">42.8 GB</p>
                      <p className="text-[10px] text-white/40 uppercase mt-1">Encodings & Database</p>
                   </div>
                   <div className="w-20 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="w-1/2 h-full bg-primary" />
                   </div>
                </div>
             </div>
             <div className="glass-card p-6">
                <h4 className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4">Recognition Load</h4>
                <div className="flex items-end justify-between">
                   <div>
                      <p className="text-2xl font-bold text-white">Low</p>
                      <p className="text-[10px] text-white/40 uppercase mt-1">CPU Usage: 14%</p>
                   </div>
                   <Cpu className="w-8 h-8 text-white/10" />
                </div>
             </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="glass-card p-6">
              <h3 className="font-bold text-white mb-6">Device Controls</h3>
              <div className="space-y-3">
                 <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="flex items-center space-x-3">
                       <RefreshCw className="w-4 h-4 text-primary" />
                       <span className="text-sm font-medium text-white">Restart Service</span>
                    </div>
                 </button>
                 <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="flex items-center space-x-3">
                       <Settings className="w-4 h-4 text-white/60" />
                       <span className="text-sm font-medium text-white">Camera Config</span>
                    </div>
                 </button>
                 <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-danger/10 group transition-colors">
                    <div className="flex items-center space-x-3">
                       <Shield className="w-4 h-4 text-danger/60 group-hover:text-danger" />
                       <span className="text-sm font-medium text-white group-hover:text-danger">Factory Reset</span>
                    </div>
                 </button>
              </div>
           </div>

           <div className="glass-card p-6 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
              <h3 className="font-bold text-white text-sm mb-2">Need to add a device?</h3>
              <p className="text-xs text-white/50 leading-relaxed mb-4">You can connect IP cameras via the backend configuration file or add them manually through the API console.</p>
              <button className="text-xs font-bold text-primary hover:underline">Read Documentation →</button>
           </div>
        </div>
      </div>
    </div>
  );
}
