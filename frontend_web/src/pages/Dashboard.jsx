import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, CheckCircle, Clock, AlertCircle, X, Search } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_BASE = "http://127.0.0.1:5000/api";

const dataMock = [
  { name: 'Mon', present: 400, absent: 24 },
  { name: 'Tue', present: 300, absent: 139 },
  { name: 'Wed', present: 200, absent: 280 },
  { name: 'Thu', present: 278, absent: 190 },
  { name: 'Fri', present: 189, absent: 48 },
  { name: 'Sat', present: 239, absent: 38 },
  { name: 'Sun', present: 349, absent: 43 },
];

const StatCard = ({ title, value, icon: Icon, trend, colorClass, onClick }) => (
  <motion.div 
    whileHover={{ y: -5, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="glass-card p-6 flex items-start justify-between relative overflow-hidden group cursor-pointer"
  >
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity ${colorClass}`}></div>
    <div>
      <p className="text-white/60 font-medium text-sm mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-white">{value}</h3>
      <p className="text-xs text-success mt-2 font-medium">{trend}</p>
    </div>
    <div className={`p-3 rounded-xl bg-white/5 ${colorClass.replace('bg-', 'text-')}`}>
      <Icon className="w-6 h-6" />
    </div>
  </motion.div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    present_today: 0,
    attendance_rate: "0%",
    late_arrivals: 0,
    absent: 0
  });
  const [recentScans, setRecentScans] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [dailyStatus, setDailyStatus] = useState([]);
  const [modalType, setModalType] = useState(null); // 'Present', 'Absent', 'Total'
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    try {
      const statsRes = await fetch(`${API_BASE}/stats`);
      const statsData = await statsRes.json();
      setStats(statsData);

      const attendanceRes = await fetch(`${API_BASE}/attendance`);
      const attendanceData = await attendanceRes.json();
      setRecentScans(attendanceData.slice(0, 5));

      const chartRes = await fetch(`${API_BASE}/chart-data`);
      const chartData = await chartRes.json();
      setChartData(chartData);
      
      const statusRes = await fetch(`${API_BASE}/daily-status`);
      const statusData = await statusRes.json();
      setDailyStatus(statusData);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const filteredUsers = dailyStatus.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (modalType === 'Present') return u.status === 'Present' && matchesSearch;
    if (modalType === 'Absent') return u.status === 'Absent' && matchesSearch;
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-textPrimary">Overview</h2>
          <p className="text-white/50 text-sm">Real-time attendance analytics</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={stats.total_users} icon={Users} trend="+12 this month" colorClass="bg-primary" onClick={() => setModalType('Total')} />
        <StatCard title="Present Today" value={stats.present_today} icon={CheckCircle} trend={`${stats.attendance_rate} Attendance`} colorClass="bg-success" onClick={() => setModalType('Present')} />
        <StatCard title="Late Arrivals" value={stats.late_arrivals} icon={Clock} trend="-5% from yesterday" colorClass="bg-accent" />
        <StatCard title="Absent" value={stats.absent} icon={AlertCircle} trend="Requires attention" colorClass="bg-danger" onClick={() => setModalType('Absent')} />
      </div>

      {/* List Modal */}
      <AnimatePresence>
        {modalType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setModalType(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-slate-900 border border-white/10 w-full max-w-2xl rounded-3xl p-8 shadow-2xl flex flex-col max-h-[80vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white">{modalType} Employees</h3>
                  <p className="text-white/50 text-sm">Showing {filteredUsers.length} records</p>
                </div>
                <button onClick={() => setModalType(null)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X className="w-6 h-6 text-white/50" />
                </button>
              </div>

              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input 
                  type="text" 
                  placeholder="Search names..." 
                  className="glass-input w-full pl-10 py-3 rounded-xl"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="flex-1 overflow-auto space-y-3 pr-2 custom-scrollbar">
                {filteredUsers.map((user, i) => (
                  <motion.div 
                    key={user.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full border-2 border-primary/20 overflow-hidden">
                        {user.profile_pic ? (
                          <img src={`http://127.0.0.1:5000${user.profile_pic}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {user.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-white font-bold">{user.name}</p>
                        <p className="text-xs text-white/40">{user.department || 'General'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                        user.status === 'Present' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                      }`}>
                        {user.status}
                      </span>
                      {user.time && <p className="text-[10px] text-white/30 mt-1 font-mono">{user.time.slice(0, 5)}</p>}
                    </div>
                  </motion.div>
                ))}
                {filteredUsers.length === 0 && (
                  <p className="text-center text-white/30 py-10">No matching employees found.</p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-bold text-textPrimary mb-6">Weekly Attendance Heatmap</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length > 0 ? chartData : dataMock} margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} axisLine={false} tickLine={false} />
                <YAxis 
                  stroke="rgba(255,255,255,0.5)" 
                  tick={{fill: 'rgba(255,255,255,0.5)'}} 
                  axisLine={false} 
                  tickLine={false}
                  allowDecimals={false}
                  label={{ value: 'No. of Employees', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.5)', style: { textAnchor: 'middle', fontSize: '12px', fontWeight: 'bold' } }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="present" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" />
                <Area type="monotone" dataKey="absent" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorAbsent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-textPrimary mb-6">Live Scans</h3>
          <div className="space-y-4">
            {recentScans.map((scan, i) => (
              <motion.div 
                key={scan.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-0.5">
                    <div className="w-full h-full bg-background rounded-full border-2 border-transparent overflow-hidden">
                      {scan.profile_pic ? (
                        <img src={`http://127.0.0.1:5000${scan.profile_pic}`} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                          {scan.user_name?.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{scan.user_name}</p>
                    <p className="text-xs text-white/50">{scan.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-success">{scan.time.slice(0, 5)}</p>
                  <p className="text-xs text-white/50">In</p>
                </div>
              </motion.div>
            ))}
            {recentScans.length === 0 && (
              <p className="text-center text-white/30 text-sm py-10">No recent scans</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
