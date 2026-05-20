import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Bell, Info, Shield, Search } from 'lucide-react';
import clsx from 'clsx';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/attendance");
        const data = await res.json();
        // Transform attendance into "alerts"
        setAlerts(data.map(d => ({
          id: d.id,
          type: 'success',
          title: `Verification Success`,
          message: `${d.user_name} marked present at ${d.time.slice(0, 5)}`,
          time: d.time.slice(0, 5),
          date: d.date,
          icon: CheckCircle
        })));
      } catch (err) {
        console.error("Failed to fetch alerts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">System Alerts</h1>
          <p className="text-white/50 mt-1">Real-time log of security and entry events</p>
        </div>
        <div className="flex space-x-2">
           <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 text-xs font-bold hover:text-white transition-all uppercase tracking-widest">Clear All</button>
        </div>
      </div>

      <div className="max-w-4xl space-y-4">
        {loading ? (
          <div className="text-center py-20 text-white/20">Loading activity feed...</div>
        ) : alerts.length > 0 ? (
          alerts.map((alert, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={alert.id} 
              className="glass-card p-4 hover:bg-white/10 transition-all cursor-pointer group border-l-4 border-l-success"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-2 rounded-lg bg-success/10 text-success group-hover:scale-110 transition-transform">
                    <alert.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{alert.title}</h4>
                    <p className="text-white/60 text-xs mt-0.5">{alert.message}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-bold text-white/30 uppercase">{alert.time}</p>
                   <p className="text-[10px] text-white/20 mt-1">{alert.date}</p>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="glass-card p-20 text-center flex flex-col items-center justify-center">
             <Bell className="w-12 h-12 text-white/5 mb-4" />
             <p className="text-white/30 italic">No alerts found</p>
          </div>
        )}
      </div>
    </div>
  );
}
