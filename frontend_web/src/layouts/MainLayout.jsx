import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  ScanFace, 
  Users, 
  LogOut, 
  Bell, 
  User, 
  Settings as SettingsIcon, 
  Shield, 
  ChevronLeft, 
  ChevronRight,
  CheckCircle,
  Search,
  Clock,
  Activity,
  FileText,
  Camera,
  AlertTriangle,
  UserCircle,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import clsx from 'clsx';

export default function MainLayout() {
  const location = useLocation();
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/api/attendance");
      const data = await res.json();
      setNotifications(data.slice(0, 5));
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const menuGroups = [
    {
      title: 'Core',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/capture', label: 'Live Monitoring', icon: ScanFace },
        { path: '/attendance', label: 'Attendance', icon: FileText },
        { path: '/users', label: 'Employees', icon: Users },
        { path: '/reports', label: 'Reports', icon: Activity },
      ]
    },
    {
      title: 'System',
      items: [
        { path: '/devices', label: 'Devices/Cameras', icon: Camera },
        { path: '/alerts', label: 'Alerts', icon: AlertTriangle },
        { path: '/settings', label: 'Settings', icon: SettingsIcon },
      ]
    },
    {
      title: 'Account',
      items: [
        { path: '/profile', label: 'Profile', icon: UserCircle },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        animate={{ width: isCollapsed ? 80 : 280 }}
        transition={{ type: 'spring', stiffness: 300, damping: 35 }}
        className="glass-card m-4 flex flex-shrink-0 flex-col justify-between border-white/10 relative overflow-visible z-30"
      >
        {/* Collapse Toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/50 z-50 hover:scale-110 transition-transform"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo Section */}
          <div className={clsx("p-6 flex items-center border-b border-white/5", isCollapsed ? "justify-center" : "space-x-3")}>
            <motion.div 
              layout
              className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-primary/30 flex-shrink-0"
            >
              <img src="/logo.png" alt="AttendX Logo" className="w-full h-full object-cover" />
            </motion.div>
            {!isCollapsed && (
              <motion.h1 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold text-textPrimary tracking-tight whitespace-nowrap"
              >
                Attend<span className="text-primary">X</span>
              </motion.h1>
            )}
          </div>
          
          {/* Navigation Groups */}
          <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
            {menuGroups.map((group, idx) => (
              <div key={group.title} className={clsx(idx !== 0 && "mt-6")}>
                {!isCollapsed ? (
                  <h3 className="px-4 text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-2">
                    {group.title}
                  </h3>
                ) : (
                  <div className="h-px bg-white/5 mx-2 mb-4" />
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link 
                        key={item.path} 
                        to={item.path}
                        onMouseEnter={() => setHoveredItem(item.path)}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <motion.div
                          whileHover={{ x: isCollapsed ? 0 : 4 }}
                          whileTap={{ scale: 0.98 }}
                          className={clsx(
                            "flex items-center px-4 py-2.5 rounded-xl transition-all duration-300 relative group",
                            isCollapsed ? "justify-center" : "space-x-3",
                            isActive 
                              ? "bg-primary/15 text-white shadow-[0_0_15px_rgba(59,130,246,0.1)] border-l-2 border-primary" 
                              : "text-white/50 hover:bg-white/5 hover:text-white"
                          )}
                        >
                          <Icon className={clsx(
                            "w-5 h-5 transition-transform duration-300 group-hover:scale-110", 
                            isActive ? "text-primary" : ""
                          )} />
                          {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
                          
                          {/* Tooltip */}
                          <AnimatePresence>
                            {isCollapsed && hoveredItem === item.path && (
                              <motion.div
                                initial={{ opacity: 0, x: 0 }}
                                animate={{ opacity: 1, x: 15 }}
                                exit={{ opacity: 0, x: 0 }}
                                className="absolute left-full ml-4 px-3 py-1.5 bg-background/90 backdrop-blur-md border border-white/10 rounded-lg text-xs font-semibold text-white whitespace-nowrap shadow-2xl z-[100]"
                              >
                                {item.label}
                                <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-background/90 border-l border-b border-white/10 rotate-45" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Logout at bottom */}
          <div className="p-3 border-t border-white/5 mt-auto">
            <button onClick={handleLogout} className="w-full">
              <motion.div
                whileHover={{ x: isCollapsed ? 0 : 5 }}
                className={clsx(
                  "flex items-center rounded-xl text-danger/80 hover:text-danger hover:bg-danger/10 transition-colors py-2.5 px-4",
                  isCollapsed ? "justify-center" : "space-x-3"
                )}
              >
                <LogOut className="w-5 h-5" />
                {!isCollapsed && <span className="font-medium text-sm">Logout</span>}
              </motion.div>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Enhanced Topbar */}
        <header className="h-20 flex items-center justify-between px-8 bg-background/50 backdrop-blur-md border-b border-white/5 sticky top-0 z-20">
          {/* Left: Search Bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search employees, records..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/10 transition-all"
              />
            </div>
          </div>

          {/* Right: Info & Actions */}
          <div className="flex items-center space-x-6 ml-auto">
            {/* System Status */}
            <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
              <div className="w-2 h-2 rounded-full bg-success animate-status-pulse" />
              <span className="text-[10px] font-bold text-success uppercase tracking-wider">System Online</span>
            </div>

            {/* Date/Time */}
            <div className="hidden sm:flex items-center space-x-3 text-white/60 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
              <Clock className="w-4 h-4" />
              <div className="flex flex-col items-start leading-none">
                <span className="text-xs font-bold text-white">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-[9px] uppercase tracking-tighter mt-1">
                  {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2 border-l border-white/10 pl-6">
              {/* Theme Toggle Placeholder */}
              <button className="p-2 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                <Sun className="w-5 h-5" />
              </button>

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setIsNotifyOpen(!isNotifyOpen)}
                  className="p-2 rounded-full hover:bg-white/5 text-white/70 transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full border border-background" />
                  )}
                </button>

                <AnimatePresence>
                  {isNotifyOpen && (
                    <>
                      <div className="fixed inset-0" onClick={() => setIsNotifyOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-80 glass-card border-white/10 shadow-2xl z-[100] overflow-hidden"
                      >
                        <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-white/50">Recent Activity</h3>
                          <span className="px-2 py-0.5 rounded text-[9px] bg-primary/20 text-primary font-bold">LIVE</span>
                        </div>
                        <div className="max-h-[350px] overflow-auto custom-scrollbar">
                          {notifications.map((n, i) => (
                            <div key={i} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors group">
                              <div className="flex space-x-3">
                                <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                  <CheckCircle className="w-4 h-4 text-success" />
                                </div>
                                <div>
                                  <p className="text-xs text-white/90">
                                    <span className="font-bold text-white">{n.user_name}</span> verified
                                  </p>
                                  <p className="text-[10px] text-white/40 mt-1">
                                    {n.time.slice(0, 5)} • {n.status}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="p-3 bg-white/5 text-center">
                          <button className="text-[10px] font-bold text-primary hover:underline">View All Alerts</button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Profile Dropdown */}
              <div className="relative">
                <div 
                  onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
                  className="flex items-center space-x-3 ml-2 p-1 pr-3 rounded-full hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/10"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-xs font-bold text-white leading-none">Admin</span>
                    <span className="text-[9px] text-white/40 mt-1 uppercase">Manager</span>
                  </div>
                </div>

                <AnimatePresence>
                  {isAdminMenuOpen && (
                    <>
                      <div className="fixed inset-0" onClick={() => setIsAdminMenuOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-56 glass-card border-white/10 shadow-2xl z-[100] p-2"
                      >
                        <div className="px-3 py-2 border-b border-white/5 mb-1">
                          <p className="text-xs font-bold text-white">System Administrator</p>
                          <p className="text-[10px] text-white/30">admin@attendx.com</p>
                        </div>
                        <Link to="/profile" onClick={() => setIsAdminMenuOpen(false)}>
                          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-white/70 hover:bg-white/5 hover:text-white transition-colors">
                            <UserCircle className="w-4 h-4" />
                            <span className="text-sm">My Profile</span>
                          </div>
                        </Link>
                        <Link to="/settings" onClick={() => setIsAdminMenuOpen(false)}>
                          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-white/70 hover:bg-white/5 hover:text-white transition-colors">
                            <Monitor className="w-4 h-4" />
                            <span className="text-sm">Admin Console</span>
                          </div>
                        </Link>
                        <div className="h-px bg-white/5 my-1" />
                        <button onClick={handleLogout} className="w-full">
                          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg text-danger/80 hover:bg-danger/10 hover:text-danger transition-colors">
                            <LogOut className="w-4 h-4" />
                            <span className="text-sm">Sign Out</span>
                          </div>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content Container */}
        <main className="flex-1 overflow-auto p-8 custom-scrollbar">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
