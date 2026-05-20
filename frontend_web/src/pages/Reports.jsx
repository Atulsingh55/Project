import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { Download, FileText, TrendingUp, Users, Calendar, AlertCircle } from 'lucide-react';

export default function Reports() {
  const [stats, setStats] = useState({ total_users: 0, present_today: 0, attendance_rate: '0%', absent: 0 });
  const [chartData, setChartData] = useState([]);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await fetch("http://127.0.0.1:5000/api/stats");
        const statsData = await statsRes.json();
        setStats(statsData);

        const chartRes = await fetch("http://127.0.0.1:5000/api/chart-data");
        const chartData = await chartRes.json();
        setChartData(chartData);
      } catch (err) {
        console.error("Failed to fetch report data:", err);
      }
    };
    fetchData();
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/api/export", { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert(`Export successful! Report saved to: ${data.path}`);
      }
    } catch (err) {
      alert("Export failed. Please check backend connection.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">System Reports</h1>
          <p className="text-white/50 mt-1">Analytics and data export tools</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={isExporting}
          className="btn-primary flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Generating...' : 'Export Full CSV'}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Avg. Attendance', value: stats.attendance_rate, icon: TrendingUp, color: 'text-primary' },
          { label: 'Total Enrolled', value: stats.total_users, icon: Users, color: 'text-secondary' },
          { label: 'Present Today', value: stats.present_today, icon: Calendar, color: 'text-success' },
          { label: 'Missing Records', value: stats.absent, icon: AlertCircle, color: 'text-danger' },
        ].map((item, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={item.label} 
            className="glass-card p-6"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-white/30 uppercase tracking-widest">{item.label}</p>
                <h3 className="text-2xl font-bold text-white mt-2">{item.value}</h3>
              </div>
              <div className={`p-2 rounded-lg bg-white/5 ${item.color}`}>
                <item.icon className="w-5 h-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
             <TrendingUp className="w-5 h-5 text-primary" />
             <span>Weekly Attendance Trends</span>
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="present" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
             <Users className="w-5 h-5 text-secondary" />
             <span>Presence vs Absence</span>
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="present" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="rgba(239, 68, 68, 0.2)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
