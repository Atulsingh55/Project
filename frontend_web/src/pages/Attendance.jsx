import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Calendar, Clock, User, CheckCircle, Filter, Download } from 'lucide-react';
import clsx from 'clsx';

export default function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAttendance = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/attendance");
      const data = await res.json();
      setRecords(data);
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const filteredRecords = records.filter(r => 
    r.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Attendance Logs</h1>
          <p className="text-white/50 mt-1">Real-time history of all verified entries</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchAttendance}
            className="btn-secondary flex items-center space-x-2 py-2"
          >
            <Clock className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input 
              type="text" 
              placeholder="Filter by name or status..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="flex gap-2">
             <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all">
                <Filter className="w-5 h-5" />
             </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-white/30 text-xs uppercase tracking-widest font-bold">
                <th className="px-4 py-4">Employee</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Time</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-white/20">Loading records...</td>
                </tr>
              ) : filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={record.id} 
                    className="group hover:bg-white/5 transition-colors"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-white/5 overflow-hidden flex-shrink-0 border border-white/10">
                          {record.profile_pic ? (
                            <img src={`http://127.0.0.1:5000${record.profile_pic}`} alt={record.user_name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white/20" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-white group-hover:text-primary transition-colors">{record.user_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-white/70">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-white/20" />
                        <span>{record.date}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-white/70 font-mono">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-white/20" />
                        <span>{record.time.slice(0, 8)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={clsx(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        record.status === 'Present' ? "bg-success/20 text-success" : "bg-warning/20 text-warning"
                      )}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                       <CheckCircle className="w-5 h-5 text-success ml-auto opacity-50" />
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-white/20 italic">No attendance records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
