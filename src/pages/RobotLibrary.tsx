import React, { useState } from 'react';
import { Search, Filter, ChevronRight, Star, Clock, Cpu, Package, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROBOT_TEMPLATES, saveProject, createNewProject } from '../store/projectStore';
import { Card, Badge, Button } from '../components/ui';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../constants/nav';
import type { RobotTemplate } from '../types';

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: 'green',
  intermediate: 'cyan',
  advanced: 'yellow',
};

const CATEGORIES = ['all', 'mobile', 'arm', 'humanoid', 'aerial', 'legged', 'industrial'] as const;

const RobotLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<RobotTemplate | null>(null);
  const navigate = useNavigate();

  const filtered = ROBOT_TEMPLATES.filter(t => {
    const matchesSearch = !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = selectedCategory === 'all' || t.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleUseTemplate = (template: RobotTemplate) => {
    const proj = createNewProject(template.name, template.category, template.description);
    Object.assign(proj, {
      architecture: template.architecture,
      components: template.components,
      tags: template.tags,
      status: 'draft' as const,
    });
    saveProject(proj);
    navigate(`/designer?id=${proj.id}`);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white mb-1">Robot Template Library</h2>
        <p className="text-sm text-slate-500">Pre-engineered robot templates to jumpstart your project.</p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search templates, tags, controllers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#0d1529] border border-white/10 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                  : 'border-white/10 text-slate-500 hover:text-slate-300 hover:border-white/20'
              }`}
            >
              {cat === 'all' ? 'All' : (CATEGORY_ICONS[cat] + ' ' + CATEGORY_LABELS[cat])}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Template list */}
        <div className="lg:col-span-2 space-y-3">
          {filtered.length === 0 ? (
            <Card className="p-8 text-center">
              <Filter size={28} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No templates match your search.</p>
            </Card>
          ) : (
            filtered.map(template => (
              <Card
                key={template.id}
                hover
                onClick={() => setSelectedTemplate(template)}
                className={`p-5 transition-all ${selectedTemplate?.id === template.id ? 'border-cyan-500/30 bg-[#111d35]' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-3xl flex-shrink-0 mt-0.5">{CATEGORY_ICONS[template.category]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-bold text-white">{template.name}</span>
                      {template.featured && (
                        <span className="flex items-center gap-0.5 text-[10px] text-yellow-400 font-medium">
                          <Star size={10} fill="currentColor" /> Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed mb-3">{template.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant={DIFFICULTY_COLORS[template.difficulty] as 'green' | 'cyan' | 'yellow'}>
                        {template.difficulty}
                      </Badge>
                      <Badge variant="slate" className="flex items-center gap-1">
                        <Package size={10} /> {template.components.length} components
                      </Badge>
                      <Badge variant="slate" className="flex items-center gap-1">
                        <Clock size={10} /> {template.estimatedTime}
                      </Badge>
                      <Badge variant="slate">₹{template.estimatedCost}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {template.tags.map(tag => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-600 font-mono">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronRight size={16} className={`flex-shrink-0 mt-1 transition-colors ${selectedTemplate?.id === template.id ? 'text-cyan-400' : 'text-slate-700'}`} />
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {selectedTemplate ? (
            <>
              <Card className="p-5 border-cyan-500/15">
                <div className="text-2xl mb-3">{CATEGORY_ICONS[selectedTemplate.category]}</div>
                <h3 className="text-base font-bold text-white mb-1">{selectedTemplate.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{selectedTemplate.description}</p>
                <Button
                  className="w-full justify-center"
                  icon={<ArrowRight size={15} />}
                  onClick={() => handleUseTemplate(selectedTemplate)}
                >
                  Start with this Template
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-center mt-2 text-slate-600"
                  onClick={() => setSelectedTemplate(null)}
                >
                  Dismiss
                </Button>
              </Card>

              <Card className="p-4">
                <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-3">Architecture</div>
                <p className="text-xs text-slate-400 leading-relaxed">{selectedTemplate.architecture}</p>
              </Card>

              <Card className="p-4">
                <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Cpu size={11} /> Component List
                </div>
                <div className="space-y-2">
                  {selectedTemplate.components.map(c => (
                    <div key={c.id} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/60 flex-shrink-0" />
                      <span className="text-xs text-slate-400 flex-1 truncate">{c.name}</span>
                      <span className="text-[10px] text-slate-600 font-mono flex-shrink-0">×{c.quantity}</span>
                      <span className="text-[10px] text-slate-600 flex-shrink-0">₹{c.estimatedCost}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/5 pt-2 mt-2 flex justify-between">
                    <span className="text-xs text-slate-500">Estimated Total</span>
                    <span className="text-xs font-bold text-cyan-400">
                      ₹{selectedTemplate.components.reduce((acc, c) => acc + c.estimatedCost * c.quantity, 0)}
                    </span>
                  </div>
                </div>
              </Card>
            </>
          ) : (
            <Card className="p-8 text-center">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-xs text-slate-600">Select a template to see its details and components.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default RobotLibrary;
