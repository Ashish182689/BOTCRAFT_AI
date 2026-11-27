import React from 'react';
import { Bell, Settings, Search } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const TopBar: React.FC<TopBarProps> = ({ title, subtitle, actions }) => {
  return (
    <header className="z-10 flex h-16 flex-shrink-0 items-center justify-between border-b border-white/10 bg-[#0a0f1e]/90 py-2 pl-16 pr-4 backdrop-blur-sm sm:pr-6 md:pl-6">
      <div className="flex flex-col justify-center">
        <h1 className="text-sm font-semibold leading-tight text-white sm:text-base">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 hidden text-xs leading-tight text-slate-500 sm:block">{subtitle}</p>
        )}
      </div>
      <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
        {actions}
        <button aria-label="Search" className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300">
          <Search size={16} />
        </button>
        <button aria-label="Notifications" className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300">
          <Bell size={16} />
        </button>
        <button aria-label="Settings" className="hidden rounded-lg p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300 sm:block">
          <Settings size={16} />
        </button>
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-xs font-bold text-white ml-1">
          E
        </div>
      </div>
    </header>
  );
};

export default TopBar;
