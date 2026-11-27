import React from 'react';
import { Bot, Cpu, Layers, Zap, Wrench, FileCode, ShieldCheck, FileText } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: React.createElement(Bot, { size: 18 }), path: '/' },
  { id: 'library', label: 'Robot Library', icon: React.createElement(Layers, { size: 18 }), path: '/library' },
  { id: 'designer', label: 'AI Designer', icon: React.createElement(Cpu, { size: 18 }), path: '/designer' },
  { id: 'blueprint', label: '2D Blueprint', icon: React.createElement(Zap, { size: 18 }), path: '/blueprint' },
  { id: 'workshop', label: '3D Workshop', icon: React.createElement(Wrench, { size: 18 }), path: '/workshop' },
  { id: 'components', label: 'Component Lab', icon: React.createElement(Layers, { size: 18 }), path: '/components' },
  { id: 'wiring', label: 'Wiring Studio', icon: React.createElement(Zap, { size: 18 }), path: '/wiring' },
  { id: 'codegen', label: 'Code Generator', icon: React.createElement(FileCode, { size: 18 }), path: '/codegen' },
  { id: 'validation', label: 'Validation', icon: React.createElement(ShieldCheck, { size: 18 }), path: '/validation' },
  { id: 'report', label: 'PDF Report', icon: React.createElement(FileText, { size: 18 }), path: '/report' },
];

export const CATEGORY_LABELS: Record<string, string> = {
  mobile: 'Mobile Robot',
  arm: 'Robotic Arm',
  humanoid: 'Humanoid',
  aerial: 'Aerial Robot',
  legged: 'Legged Robot',
  industrial: 'Industrial Robot',
};

export const CATEGORY_ICONS: Record<string, string> = {
  mobile: '🤖',
  arm: '🦾',
  humanoid: '🧑‍🤖',
  aerial: '🚁',
  legged: '🦿',
  industrial: '🏭',
};

export const STATUS_COLORS: Record<string, string> = {
  draft: 'text-slate-400 bg-slate-800',
  'in-progress': 'text-cyan-300 bg-cyan-900/40',
  complete: 'text-green-400 bg-green-900/30',
};
