import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, MoreVertical, Edit2, Trash2, Plus, X, Camera, Check } from 'lucide-react';
import Webcam from 'react-webcam';

const API_BASE = "http://127.0.0.1:5000/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [regData, setRegData] = useState({ name: '', department: '', email: '' });
  const [editingUser, setEditingUser] = useState(null);
  const [capturedFrames, setCapturedFrames] = useState([]);
  const webcamRef = useRef(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/users`);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert(`Deleted ${name}`);
        fetchUsers();
      }
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  const handleExport = async () => {
    try {
      const res = await fetch(`${API_BASE}/export`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert(`Exported successfully to: ${data.path}`);
      } else {
        alert("Failed to export: " + data.error);
      }
    } catch (err) {
      alert("Export failed");
    }
  };

  const startRegistration = async () => {
    if (!regData.name) return alert("Name is required");
    setIsRegistering(true);
    setCapturedFrames([]);
    
    // Capture 5 frames
    const frames = [];
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const frame = webcamRef.current.getScreenshot();
      if (frame) frames.push(frame);
    }
    
    if (frames.length === 0) {
      alert("Failed to capture frames");
      setIsRegistering(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...regData, images: frames })
      });
      const data = await res.json();
      if (data.success) {
        alert("User registered successfully!");
        setIsModalOpen(false);
        setRegData({ name: '', department: '', email: '' });
        fetchUsers();
      } else {
        alert("Registration failed: " + data.error);
      }
    } catch (err) {
      alert("Registration failed");
    } finally {
      setIsRegistering(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser({ ...user });
    setIsEditModalOpen(true);
  };

  const saveEdit = async () => {
    if (!editingUser.name) return alert("Name is required");
    try {
      const res = await fetch(`${API_BASE}/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingUser)
      });
      if (res.ok) {
        alert("User updated successfully!");
        setIsEditModalOpen(false);
        fetchUsers();
      } else {
        alert("Failed to update user");
      }
    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-textPrimary">User Directory</h2>
          <p className="text-white/50 text-sm">Manage employees and registration data</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center space-x-2 py-2 px-4 rounded-lg"
        >
          <Plus className="w-5 h-5" />
          <span>Add User</span>
        </button>
      </div>

      {/* Registration Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => !isRegistering && setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-slate-900 border border-white/10 w-full max-w-lg rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute right-6 top-6 p-2 hover:bg-white/5 rounded-full"
              >
                <X className="w-5 h-5 text-white/50" />
              </button>
              
              <h3 className="text-2xl font-bold text-white mb-6">Register New User</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/50 mb-1 block font-medium">Full Name</label>
                  <input 
                    type="text" 
                    className="glass-input w-full p-3 rounded-xl"
                    placeholder="Enter name..."
                    value={regData.name}
                    onChange={e => setRegData({...regData, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-white/50 mb-1 block font-medium">Department</label>
                    <input 
                      type="text" 
                      className="glass-input w-full p-3 rounded-xl"
                      placeholder="e.g. IT"
                      value={regData.department}
                      onChange={e => setRegData({...regData, department: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/50 mb-1 block font-medium">Email</label>
                    <input 
                      type="email" 
                      className="glass-input w-full p-3 rounded-xl"
                      placeholder="email@company.com"
                      value={regData.email}
                      onChange={e => setRegData({...regData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black/40 border border-white/5">
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover grayscale opacity-80"
                  />
                  {isRegistering && (
                    <div className="absolute inset-0 bg-primary/20 backdrop-blur-sm flex items-center justify-center flex-col space-y-4">
                      <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <p className="text-white font-medium">Capturing Neural Data...</p>
                    </div>
                  )}
                </div>

                <button 
                  onClick={startRegistration}
                  disabled={isRegistering}
                  className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center space-x-2 ${
                    isRegistering ? 'bg-white/10 text-white/30' : 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20'
                  }`}
                >
                  <Camera className="w-5 h-5" />
                  <span>{isRegistering ? 'Processing...' : 'Capture & Register'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={() => setIsEditModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-slate-900 border border-white/10 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="absolute right-6 top-6 p-2 hover:bg-white/5 rounded-full"
              >
                <X className="w-5 h-5 text-white/50" />
              </button>
              
              <h3 className="text-2xl font-bold text-white mb-6">Edit User Profile</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/50 mb-1 block font-medium">Full Name</label>
                  <input 
                    type="text" 
                    className="glass-input w-full p-3 rounded-xl"
                    value={editingUser.name}
                    onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 mb-1 block font-medium">Department</label>
                  <input 
                    type="text" 
                    className="glass-input w-full p-3 rounded-xl"
                    value={editingUser.department || ''}
                    onChange={e => setEditingUser({...editingUser, department: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-sm text-white/50 mb-1 block font-medium">Email</label>
                  <input 
                    type="email" 
                    className="glass-input w-full p-3 rounded-xl"
                    value={editingUser.email || ''}
                    onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                  />
                </div>

                <button 
                  onClick={saveEdit}
                  className="w-full py-4 rounded-2xl font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all flex items-center justify-center space-x-2 mt-4"
                >
                  <Check className="w-5 h-5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="glass-input w-full pl-10 py-2 rounded-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn-secondary flex items-center space-x-2 py-2 px-4 rounded-lg" onClick={handleExport}>
          <Filter className="w-5 h-5 text-white/70" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="glass-card flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/50 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Department</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase())).map((user, idx) => (
                <motion.tr 
                  key={user.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                >
                  <td className="p-4 flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full border border-white/10 overflow-hidden flex items-center justify-center bg-primary/20">
                      {user.profile_pic ? (
                        <img src={`http://127.0.0.1:5000${user.profile_pic}`} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary font-bold">{user.name.charAt(0)}</span>
                      )}
                    </div>
                    <span className="font-medium text-white">{user.name}</span>
                  </td>
                  <td className="p-4 text-white/70">{user.department || 'N/A'}</td>
                  <td className="p-4 text-white/70">{user.email || 'N/A'}</td>
                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full text-xs font-medium border bg-success/10 text-success border-success/20">
                      Active
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        className="p-2 hover:bg-white/10 rounded-lg text-white/70 transition-colors"
                        onClick={() => handleEdit(user)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        className="p-2 hover:bg-danger/20 rounded-lg text-danger transition-colors"
                        onClick={() => handleDelete(user.id, user.name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-white/30 text-sm">No users registered yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
