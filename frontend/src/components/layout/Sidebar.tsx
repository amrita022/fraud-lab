import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  Cpu,
  FlaskConical,
  BarChart3,
  ShieldAlert,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  Shield
} from 'lucide-react';

interface SidebarProps {
  apiStatus: 'checking' | 'connected' | 'disconnected';
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  apiStatus,
  isCollapsed,
  onToggleCollapse,
}) => {
  const navItems = [
    { path: '/', name: 'Overview', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { path: '/dataset', name: 'Dataset Explorer', icon: <Database className="w-4 h-4 shrink-0" /> },
    { path: '/models', name: 'Model Laboratory', icon: <Cpu className="w-4 h-4 shrink-0" /> },
    { path: '/experiments', name: 'Experiments', icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { path: '/comparison', name: 'Comparative Analysis', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { path: '/detection', name: 'Fraud Detection', icon: <ShieldAlert className="w-4 h-4 shrink-0" /> },
    { path: '/research', name: 'Research & Methodology', icon: <GraduationCap className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <aside
      className={`bg-[#0C101A] border-r border-slate-800/80 flex flex-col h-screen sticky top-0 shrink-0 transition-all duration-200 z-30 select-none ${
        isCollapsed ? 'w-16' : 'w-[230px]'
      }`}
    >
      {/* Top Header: Simple Brand & Collapse Action */}
      <div className="h-14 border-b border-slate-800/80 flex items-center justify-between px-3.5">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
            <Shield className="w-3.5 h-3.5" />
          </div>
          {!isCollapsed && (
            <div className="leading-tight truncate">
              <span className="text-xs font-semibold tracking-tight text-slate-100">
                FraudLab
              </span>
              <span className="text-[10px] text-slate-500 block">
                Research Bench
              </span>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse Sidebar"
            className="text-slate-500 hover:text-slate-300 p-1 rounded hover:bg-slate-800/50 transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            title={isCollapsed ? item.name : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-slate-800/70 text-slate-100 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40'
              } ${isCollapsed ? 'justify-center px-0' : ''}`
            }
          >
            {item.icon}
            {!isCollapsed && <span className="truncate">{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Footer: Minimal Status & Expand Button */}
      <div className="p-3 border-t border-slate-800/80 flex items-center justify-between">
        <div className={`flex items-center gap-2 ${isCollapsed ? 'mx-auto' : ''}`}>
          <div
            title={`Engine: ${apiStatus}`}
            className={`w-2 h-2 rounded-full shrink-0 ${
              apiStatus === 'connected'
                ? 'bg-emerald-400'
                : apiStatus === 'checking'
                ? 'bg-amber-400 animate-pulse'
                : 'bg-rose-500'
            }`}
          />
          {!isCollapsed && (
            <span className="text-[11px] text-slate-400 font-medium">
              {apiStatus === 'connected'
                ? 'Engine Online'
                : apiStatus === 'checking'
                ? 'Connecting...'
                : 'Offline'}
            </span>
          )}
        </div>

        {isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand Sidebar"
            className="text-slate-500 hover:text-slate-300 p-1 rounded hover:bg-slate-800/50 transition-colors mx-auto mt-2"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
