import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  CheckSquare, 
  MessageSquare, 
  Settings, 
  LogOut,
  Target
} from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { motion } from 'motion/react';

const SidebarItem = ({ to, icon: Icon, label, active, ...props }: { to: string, icon: any, label: string, active: boolean, [key: string]: any }) => (
  <Link to={to} {...props}>
    <div className={`
      flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors
      ${active ? 'bg-white/10 text-white' : 'hover:bg-white/5 font-normal text-white/70'}
    `}>
      <Icon size={16} />
      <span className="text-[13px] font-medium">{label}</span>
    </div>
  </Link>
);

export default function Layout() {
  const { logout, profile } = useAuth();
  const location = useLocation();

  const navItems = [
    { target: 'Overview', to: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { target: 'Resume Analysis', to: '/resume', icon: FileText, label: 'Resume Analysis' },
    { target: 'Skill Roadmap', to: '/tracker', icon: CheckSquare, label: 'Skill Roadmap' }, // tracker reused as roadmap/discovery concept
    { target: 'AI Coach', to: '/coach', icon: MessageSquare, label: 'AI Coach' },
    { target: 'Settings', to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] bg-[#1E293B] flex-shrink-0 flex flex-col p-4 text-white">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-6 h-6 bg-primary rounded" />
          <h1 className="text-[18px] font-extrabold tracking-tight">COPILOT</h1>
        </div>

        <nav className="flex-1 space-y-0.5">
          {navItems.map((item) => (
            <SidebarItem 
              key={item.to} 
              {...item} 
              active={location.pathname === item.to} 
            />
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-slate-300 text-slate-800 text-[10px]">{profile?.displayName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold truncate leading-none">{profile?.displayName}</span>
              <span className="text-[11px] text-white/50 truncate">Account Active</span>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start gap-3 h-9 px-2 text-white/50 hover:bg-white/5 hover:text-white" onClick={logout}>
            <LogOut size={16} />
            <span className="text-[13px]">Logout</span>
          </Button>
          <div className="text-[11px] opacity-40 px-2">Upgrade to Pro for GPT-4</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-white px-6 flex items-center justify-between flex-shrink-0">
          <div className="text-[18px] font-semibold text-slate-900 capitalize">
            {location.pathname.split('/')[1]}
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                <div className="text-[13px] font-bold text-slate-900 leading-none">{profile?.displayName}</div>
                <div className="text-[11px] text-slate-500 mt-1">{profile?.targetRole || 'Professional'}</div>
             </div>
             <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-slate-200 text-slate-600 text-[10px]">{profile?.displayName?.[0]}</AvatarFallback>
             </Avatar>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
