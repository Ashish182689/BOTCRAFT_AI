import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bot, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../../constants/nav';

interface SidebarProps {
  currentProjectName?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentProjectName }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center flex-shrink-0">
          <Bot size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-sm font-bold text-white leading-none">BOTCRAFT</div>
            <div className="text-[10px] text-cyan-400 font-mono leading-none mt-0.5 tracking-widest">AI</div>
          </div>
        )}
      </div>

      {/* Current project indicator */}
      {!collapsed && currentProjectName && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-cyan-900/20 border border-cyan-500/20">
          <div className="text-[10px] text-cyan-400/60 uppercase tracking-widest mb-0.5">Active Project</div>
          <div className="text-xs text-cyan-300 font-medium truncate">{currentProjectName}</div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150 group ${
                collapsed ? 'justify-center px-0' : ''
              } ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <span className={`flex-shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}
              {!collapsed && isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-white/5">
          <div className="text-[10px] text-slate-600 font-mono">v0.1.0-mvp</div>
          <div className="text-[9px] text-slate-700 mt-0.5">Rule-based AI • Local-only • Free</div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-charcoal-800 border border-white/10 text-slate-300"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0d1529] border-r border-white/5 transform transition-transform duration-200 md:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <div
        className={`hidden md:flex flex-col h-screen sticky top-0 bg-[#0d1529] border-r border-white/5 transition-all duration-200 flex-shrink-0 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#0d1529] border border-white/10 flex items-center justify-center text-slate-500 hover:text-cyan-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>
    </>
  );
};

export default Sidebar;
