import { motion } from 'framer-motion';
import { User, Mail, Shield, Key, Clock, LogOut, Camera } from 'lucide-react';

export default function Profile() {
  const adminInfo = {
    name: 'Administrator',
    email: 'admin@attendx.com',
    role: 'System Manager',
    lastLogin: '2026-05-15 12:45',
    permissions: ['Full Access', 'Database Management', 'User Registration']
  };

  return (
    <div className="space-y-8 max-w-5xl pb-20">
      <div>
        <h1 className="text-3xl font-bold text-white">My Profile</h1>
        <p className="text-white/50 mt-1">Manage your administrative account</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-8 flex flex-col items-center text-center">
            <div className="relative group cursor-pointer mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary to-secondary p-1">
                <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
                   <User className="w-12 h-12 text-white/20" />
                </div>
              </div>
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                 <Camera className="w-6 h-6 text-white" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-white">{adminInfo.name}</h2>
            <p className="text-primary text-xs font-bold uppercase tracking-widest mt-1">{adminInfo.role}</p>
            
            <div className="w-full mt-8 pt-8 border-t border-white/5 space-y-4">
               <div className="flex items-center space-x-3 text-white/60">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{adminInfo.email}</span>
               </div>
               <div className="flex items-center space-x-3 text-white/60">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Last active: {adminInfo.lastLogin}</span>
               </div>
            </div>
          </div>

          <button className="w-full btn-secondary flex items-center justify-center space-x-2 text-danger hover:bg-danger/10 py-3">
             <LogOut className="w-4 h-4" />
             <span>Sign Out from All Devices</span>
          </button>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-8">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
               <Shield className="w-5 h-5 text-primary" />
               <span>Security & Access</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <h4 className="text-sm font-bold text-white mb-2">Password</h4>
                  <p className="text-xs text-white/40 mb-4">Last changed 3 months ago</p>
                  <button className="text-xs font-bold text-primary hover:underline flex items-center space-x-1">
                     <Key className="w-3 h-3" />
                     <span>Update Password</span>
                  </button>
               </div>
               <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <h4 className="text-sm font-bold text-white mb-2">Two-Factor Auth</h4>
                  <p className="text-xs text-white/40 mb-4">Protect your account with 2FA</p>
                  <button className="text-xs font-bold text-success hover:underline">Enable Now</button>
               </div>
            </div>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-lg font-bold text-white mb-6">System Permissions</h3>
            <div className="flex flex-wrap gap-3">
               {adminInfo.permissions.map(p => (
                 <span key={p} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white/70 text-xs font-medium">
                   {p}
                 </span>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
