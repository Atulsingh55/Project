import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Shield, Database, Bell, Save, RefreshCw, Trash2, Sliders } from 'lucide-react';

const API_BASE = "http://127.0.0.1:5000/api";

export default function Settings() {
  const [settings, setSettings] = useState({
    face_threshold: 0.6,
    late_time: "09:30",
    notify_on_scan: true,
    auto_reload: true
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    alert("Settings saved successfully!");
  };

  const handleResetDB = () => {
    if (window.confirm("CRITICAL: This will clear all attendance logs. Continue?")) {
      alert("Database reset initiated.");
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-textPrimary">System Settings</h2>
        <p className="text-white/50 text-sm">Configure AI engine and administrative rules</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-auto pr-2 custom-scrollbar">
        {/* AI Engine Settings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 space-y-8">
            <div className="flex items-center space-x-3 text-primary">
              <Shield className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">AI Neural Engine</h3>
            </div>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-4">
                  <label className="text-sm font-medium text-white/70">Recognition Threshold</label>
                  <span className="text-primary font-mono font-bold">{settings.face_threshold}</span>
                </div>
                <input 
                  type="range" 
                  min="0.3" 
                  max="0.8" 
                  step="0.05"
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                  value={settings.face_threshold}
                  onChange={e => setSettings({...settings, face_threshold: parseFloat(e.target.value)})}
                />
                <div className="flex justify-between mt-2 text-[10px] text-white/30 uppercase tracking-widest">
                  <span>High Sensitivity</span>
                  <span>High Accuracy</span>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Auto-Reload Encodings</p>
                  <p className="text-xs text-white/40">Synchronize face data automatically after web registration</p>
                </div>
                <div 
                  className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${settings.auto_reload ? 'bg-primary' : 'bg-white/10'}`}
                  onClick={() => setSettings({...settings, auto_reload: !settings.auto_reload})}
                >
                  <motion.div 
                    animate={{ x: settings.auto_reload ? 24 : 0 }}
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 space-y-8">
            <div className="flex items-center space-x-3 text-accent">
              <Bell className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Attendance Rules</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="text-sm font-medium text-white/70 mb-2 block">Late Arrival Threshold</label>
                <input 
                  type="time" 
                  className="glass-input w-full p-3 rounded-xl text-white"
                  value={settings.late_time}
                  onChange={e => setSettings({...settings, late_time: e.target.value})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">Real-time Notifications</p>
                  <p className="text-xs text-white/40">Show alerts for new check-ins</p>
                </div>
                <div 
                  className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${settings.notify_on_scan ? 'bg-accent' : 'bg-white/10'}`}
                  onClick={() => setSettings({...settings, notify_on_scan: !settings.notify_on_scan})}
                >
                  <motion.div 
                    animate={{ x: settings.notify_on_scan ? 24 : 0 }}
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <div className="glass-card p-8 space-y-6">
            <div className="flex items-center space-x-3 text-white/70">
              <Database className="w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Maintenance</h3>
            </div>
            
            <button 
              onClick={handleResetDB}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger hover:bg-danger/20 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <Trash2 className="w-4 h-4" />
                <span className="text-sm font-medium">Clear Logs</span>
              </div>
            </button>

            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-all">
              <div className="flex items-center space-x-3">
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm font-medium">Rebuild Encodings</span>
              </div>
            </button>
          </div>

          <button 
            onClick={handleSave}
            disabled={isLoading}
            className="w-full py-4 rounded-2xl font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
