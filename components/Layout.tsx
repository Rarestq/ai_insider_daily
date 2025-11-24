import React from 'react';
import { LayoutDashboard, Radio, FileText, Settings, PlayCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      active 
        ? 'bg-blue-600 text-white' 
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-slate-900 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-blue-500">
            <Radio className="w-6 h-6 animate-pulse" />
            <h1 className="text-xl font-bold tracking-tight text-white">AI Insider Daily</h1>
          </div>
          <p className="text-xs text-slate-500 mt-2">Automated Intelligence Pipeline</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" active={currentPath === '/'} />
          <NavItem to="/run" icon={PlayCircle} label="Run Pipeline" active={currentPath === '/run'} />
          <NavItem to="/reports" icon={FileText} label="Daily Reports" active={currentPath.startsWith('/reports')} />
          <NavItem to="/sources" icon={Settings} label="Sources" active={currentPath === '/sources'} />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded p-3 text-xs text-slate-400">
            <div className="flex justify-between mb-1">
              <span>Status</span>
              <span className="text-emerald-400">Online</span>
            </div>
            <div className="flex justify-between">
              <span>Model</span>
              <span>Gemini 2.5 Flash</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950 relative">
        {children}
      </main>
    </div>
  );
};