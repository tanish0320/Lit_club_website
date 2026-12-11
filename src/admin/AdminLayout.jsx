import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Calendar, Sparkles, Flag, BookOpen, 
  Users, Image, HardDrive, Home, Megaphone, ShieldAlert, LogOut, Trophy 
} from 'lucide-react';

export const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Events System', path: '/admin/events', icon: Calendar },
    { label: 'Initium Fest', path: '/admin/initium', icon: Sparkles },
    { label: 'NHMUN Summit', path: '/admin/nhmun', icon: Flag },
    { label: 'Literary Wall', path: '/admin/literary-wall', icon: BookOpen },
    { label: 'Achievements', path: '/admin/achievements', icon: Trophy },
    { label: 'Committee', path: '/admin/committee', icon: Users },
    { label: 'Gallery Albums', path: '/admin/gallery', icon: Image },
    { label: 'Media Library', path: '/admin/media', icon: HardDrive },
    { label: 'Homepage Content', path: '/admin/homepage', icon: Home },
    { label: 'Wordplay Game', path: '/admin/wordplay', icon: Sparkles },
    { label: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    { label: 'Audit Trail Log', path: '/admin/audit-log', icon: ShieldAlert }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex text-slate-800 font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary font-black text-lg text-white w-8 h-8 rounded flex items-center justify-center">
              NH
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight text-white">Lit Club CMS</h1>
              <span className="text-[10px] text-slate-400 block font-mono">v2.5 Production</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-md transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-white border-l-4 border-primary'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 text-slate-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Admin User Info Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-white truncate max-w-[130px]">{user?.name}</div>
            <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono uppercase">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              {navItems.find(i => i.path === location.pathname)?.label || 'Administration'}
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <span>Server Status: <strong className="text-emerald-600 font-bold">Online</strong></span>
            <span>•</span>
            <Link to="/" target="_blank" className="text-slate-700 hover:text-primary font-semibold underline">
              View Live Website ↗
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
