import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Megaphone, Users, FileText, Settings, LogOut } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import { StandardModal } from '../ui/StandardModal';
import { cn } from '../../lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', path: '/' },
  { icon: Megaphone, label: 'Campaigns', path: '/campaigns' },
  { icon: Users, label: 'Leads CRM', path: '/crm' },
  { icon: FileText, label: 'Documents', path: '/documents' },
];

export function DashboardLayout() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const profileRef = useRef(null);
  
  const { logout, showToast, user } = React.useContext(AppContext);
  const navigate = useNavigate();

  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditEmail(user.email || '');
    }
  }, [user]);

  const handleSaveProfile = () => {
    setIsSettingsModalOpen(false);
    showToast('Profile updated successfully');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex overflow-hidden">

      {/* Floating Sidebar */}
      <motion.aside 
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-64 bg-white border-r border-slate-200 flex flex-col z-10"
      >
        <div className="p-6">
          <h1 className="text-2xl font-bold text-indigo-600">
            TingisHub
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) => cn(
                "w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200",
                isActive 
                  ? "bg-indigo-50 text-indigo-700 font-semibold" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} className={cn(isActive ? "text-indigo-600" : "text-slate-400")} />
                  <span className="font-medium">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>


      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col max-h-screen overflow-hidden z-10">
        {/* Top Header */}
        <motion.header 
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="h-24 px-8 flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Welcome back, Alex</h2>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative" ref={profileRef}>
              <div 
                className="flex items-center space-x-3 cursor-pointer group"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">Alex Doe</p>
                  <p className="text-xs text-slate-500">Admin</p>
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-indigo-100 shadow-sm flex items-center justify-center bg-indigo-50 transition-transform group-hover:scale-105">
                  <span className="font-bold text-sm text-indigo-700">AD</span>
                </div>
              </div>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-12 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-[100] overflow-hidden"
                  >
                <button 
                  onClick={() => {
                    setIsProfileOpen(false);
                    setIsSettingsModalOpen(true);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <Settings size={16} />
                  <span>Profile Settings</span>
                </button>
                <button 
                  onClick={async () => {
                    setIsProfileOpen(false);
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                >
                      <LogOut size={16} />
                      <span>Log Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-8 pt-2 z-10">
          <Outlet />
        </main>
      </div>

      {/* Profile Settings Modal */}
      <StandardModal 
        isOpen={isSettingsModalOpen} 
        onClose={() => setIsSettingsModalOpen(false)} 
        title="Profile Setup"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input 
              type="text" 
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
            <input 
              type="email" 
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          
          <div className="pt-4 flex justify-end">
            <button 
              onClick={handleSaveProfile}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors shadow-sm"
            >
              Save Changes
            </button>
          </div>
        </div>
      </StandardModal>
    </div>
  );
}
