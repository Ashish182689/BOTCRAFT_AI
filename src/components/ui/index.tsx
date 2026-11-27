import React from 'react';
import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react';

interface BadgeProps {
  variant?: 'default' | 'cyan' | 'blue' | 'green' | 'yellow' | 'red' | 'slate';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', size = 'sm', children, className = '' }) => {
  const variants = {
    default: 'bg-slate-700/60 text-slate-300 border-slate-600/40',
    cyan: 'bg-cyan-900/40 text-cyan-300 border-cyan-500/30',
    blue: 'bg-blue-900/40 text-blue-300 border-blue-500/30',
    green: 'bg-green-900/30 text-green-400 border-green-500/30',
    yellow: 'bg-yellow-900/30 text-yellow-400 border-yellow-500/30',
    red: 'bg-red-900/30 text-red-400 border-red-500/30',
    slate: 'bg-slate-800/80 text-slate-400 border-slate-600/30',
  };
  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };
  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </span>
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', glow = false, onClick, hover = false }) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-white/10 bg-[#101827] shadow-sm shadow-black/20 ${glow ? 'glow-cyan' : ''} ${hover || onClick ? 'cursor-pointer transition-colors hover:border-cyan-500/30 hover:bg-[#141f31]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-900/30',
    secondary: 'bg-[#1a2035] hover:bg-[#1f2840] text-slate-200 border border-white/10 hover:border-cyan-500/30',
    ghost: 'hover:bg-white/5 text-slate-400 hover:text-slate-200',
    danger: 'bg-red-900/40 hover:bg-red-900/60 text-red-400 border border-red-500/30',
    outline: 'border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-sm px-5 py-2.5 gap-2',
  };
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${variants[variant]} ${sizes[size]} ${disabled || loading ? 'cursor-not-allowed opacity-50' : ''} ${className}`}
    >
      {loading ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
    </button>
  );
};

interface AlertProps {
  type: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({ type, title, children, className = '' }) => {
  const configs = {
    info: { icon: <Info size={16} />, border: 'border-blue-500/30', bg: 'bg-blue-900/20', text: 'text-blue-300', iconColor: 'text-blue-400' },
    warning: { icon: <AlertTriangle size={16} />, border: 'border-yellow-500/30', bg: 'bg-yellow-900/15', text: 'text-yellow-300', iconColor: 'text-yellow-400' },
    error: { icon: <XCircle size={16} />, border: 'border-red-500/30', bg: 'bg-red-900/15', text: 'text-red-300', iconColor: 'text-red-400' },
    success: { icon: <CheckCircle size={16} />, border: 'border-green-500/30', bg: 'bg-green-900/15', text: 'text-green-300', iconColor: 'text-green-400' },
  };
  const c = configs[type];
  return (
    <div className={`flex gap-3 p-3 rounded-lg border ${c.border} ${c.bg} ${className}`}>
      <span className={`flex-shrink-0 mt-0.5 ${c.iconColor}`}>{c.icon}</span>
      <div className={`text-xs ${c.text}`}>
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        {children}
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  accentColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, accentColor = 'text-cyan-400' }) => (
  <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-4 shadow-sm shadow-black/20">
    {icon && (
      <div className={`p-2 rounded-lg bg-white/5 ${accentColor} flex-shrink-0`}>
        {icon}
      </div>
    )}
    <div className="min-w-0">
      <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">{label}</div>
      <div className={`text-xl font-bold ${accentColor}`}>{value}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
    </div>
  </div>
);

export const Divider: React.FC<{ label?: string; className?: string }> = ({ label, className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="flex-1 h-px bg-white/5" />
    {label && <span className="text-[10px] text-slate-600 uppercase tracking-widest flex-shrink-0">{label}</span>}
    <div className="flex-1 h-px bg-white/5" />
  </div>
);
