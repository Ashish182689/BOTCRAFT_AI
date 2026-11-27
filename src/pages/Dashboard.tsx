import React, { useState, useEffect } from 'react';
import {
  Bot, FolderOpen, Plus, TrendingUp, Cpu, Layers,
  Clock, ArrowRight, Zap, ChevronRight, Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getProjects, seedDemoProject, ROBOT_TEMPLATES } from '../store/projectStore';
import { Card, Badge, Button, StatCard } from '../components/ui';
import { CATEGORY_LABELS, CATEGORY_ICONS, STATUS_COLORS } from '../constants/nav';
import type { RobotProject } from '../types';

const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<RobotProject[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    seedDemoProject();
    setProjects(getProjects());
  }, []);

  const stats = {
    total: projects.length,
    inProgress: projects.filter(p => p.status === 'in-progress').length,
    complete: projects.filter(p => p.status === 'complete').length,
    totalComponents: projects.reduce((acc, p) => acc + p.components.length, 0),
  };

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const workflowSteps = [
    { icon: '💡', label: 'Robot Idea', path: '/designer' },
    { icon: '📋', label: 'Requirements', path: '/designer' },
    { icon: '🏗️', label: 'Architecture', path: '/designer' },
    { icon: '📐', label: '2D Blueprint', path: '/blueprint' },
    { icon: '🔩', label: '3D Workshop', path: '/workshop' },
    { icon: '🧩', label: 'Components', path: '/components' },
    { icon: '⚡', label: 'Wiring', path: '/wiring' },
    { icon: '💻', label: 'Code Gen', path: '/codegen' },
    { icon: '✅', label: 'Validation', path: '/validation' },
    { icon: '📄', label: 'PDF Report', path: '/report' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/15 bg-gradient-to-br from-[#0d1529] via-[#111d35] to-[#0a0f1e]">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative p-8 md:p-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-900/40">
              <Bot size={28} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
                BOTCRAFT <span className="text-cyan-400">AI</span>
              </h2>
              <p className="text-slate-400 text-sm mb-4">Imagine It. Engineer It. Build It.</p>
              <p className="text-slate-500 text-sm max-w-xl">
                Transform your robot ideas into complete, documented engineering projects. 
                Start from a template or describe your robot below.
              </p>
              <div className="flex flex-wrap gap-2 mt-5">
                <Button icon={<Plus size={16} />} onClick={() => navigate('/designer')}>
                  New Robot Project
                </Button>
                <Button variant="secondary" icon={<FolderOpen size={16} />} onClick={() => navigate('/library')}>
                  Browse Templates
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={stats.total} sub="All time" icon={<FolderOpen size={18} />} />
        <StatCard label="In Progress" value={stats.inProgress} sub="Active builds" icon={<Activity size={18} />} accentColor="text-blue-400" />
        <StatCard label="Completed" value={stats.complete} sub="Finished builds" icon={<TrendingUp size={18} />} accentColor="text-green-400" />
        <StatCard label="Components" value={stats.totalComponents} sub="Across all projects" icon={<Cpu size={18} />} accentColor="text-purple-400" />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Clock size={15} className="text-cyan-400" /> Recent Projects
            </h3>
            <button onClick={() => navigate('/library')} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {recentProjects.length === 0 ? (
              <Card className="p-8 text-center">
                <Bot size={32} className="text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No projects yet. Create your first robot!</p>
                <Button className="mt-4 mx-auto" icon={<Plus size={16} />} onClick={() => navigate('/designer')}>
                  Create Project
                </Button>
              </Card>
            ) : (
              recentProjects.map(proj => (
                <Card
                  key={proj.id}
                  hover
                  onClick={() => navigate(`/designer?id=${proj.id}`)}
                  className="p-4 flex items-center gap-4"
                >
                  <div className="text-2xl flex-shrink-0">{CATEGORY_ICONS[proj.category] || '🤖'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{proj.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">{proj.description}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="slate">{CATEGORY_LABELS[proj.category]}</Badge>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${STATUS_COLORS[proj.status]}`}>
                        {proj.status.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="text-xs text-slate-600">{proj.components.length} components</div>
                    <ArrowRight size={16} className="text-slate-700" />
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Quick links + Featured Template */}
        <div className="space-y-4">
          {/* Engineering Workflow */}
          <Card className="p-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Zap size={13} className="text-cyan-400" /> Engineering Workflow
            </h3>
            <div className="space-y-1">
              {workflowSteps.map((step, i) => (
                <button
                  key={i}
                  onClick={() => navigate(step.path)}
                  className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors group text-left"
                >
                  <span className="text-sm">{step.icon}</span>
                  <span className="text-xs text-slate-500 group-hover:text-slate-300 transition-colors flex-1">{step.label}</span>
                  <ChevronRight size={12} className="text-slate-700 group-hover:text-slate-500" />
                </button>
              ))}
            </div>
          </Card>

          {/* Featured template */}
          <Card className="p-4 border-cyan-500/15">
            <div className="text-[10px] text-cyan-400/60 uppercase tracking-widest mb-2">⭐ Featured Template</div>
            {ROBOT_TEMPLATES.filter(t => t.featured).map(t => (
              <div key={t.id}>
                <div className="text-sm font-bold text-white mb-1">{t.name}</div>
                <div className="text-xs text-slate-500 mb-3 leading-relaxed">{t.description}</div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="green">Beginner</Badge>
                  <Badge variant="slate">₹{t.estimatedCost}</Badge>
                  <Badge variant="slate">{t.estimatedTime}</Badge>
                </div>
                <Button variant="outline" size="sm" icon={<Layers size={14} />} onClick={() => navigate('/library')} className="w-full justify-center">
                  Use Template
                </Button>
              </div>
            ))}
          </Card>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-lg border border-white/5 bg-[#0a0f1e] px-4 py-3 flex items-start gap-3">
        <span className="text-yellow-500 text-sm mt-0.5">⚠</span>
        <p className="text-xs text-slate-600 leading-relaxed">
          <span className="text-slate-500 font-medium">Engineering Honesty Notice:</span> BOTCRAFT AI uses a local rule-based assistant. 
          Generated designs are <strong>not certified</strong>. All specifications are estimates. 
          Always verify components, wiring, and code independently before hardware testing.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
