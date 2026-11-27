import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, ChevronRight, Package, AlertTriangle } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getProject, saveProject } from '../store/projectStore';
import { Card, Badge, Button, Alert } from '../components/ui';
import type { RobotProject, Component } from '../types';

const COMPONENT_TYPES = ['controller', 'sensor', 'actuator', 'driver', 'mechanical', 'power', 'communication', 'other'];

const ComponentLab: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');
  const [project, setProject] = useState<RobotProject | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const blankComp = (): Component => ({
    id: `c_${Date.now()}`,
    name: '',
    type: 'sensor',
    quantity: 1,
    specs: {},
    estimatedCost: 0,
    notes: '',
  });

  const [form, setForm] = useState<Component>(blankComp());
  const [specKey, setSpecKey] = useState('');
  const [specVal, setSpecVal] = useState('');

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId);
      if (p) setProject(p);
    }
  }, [projectId]);

  const startEdit = (comp: Component) => {
    setForm({ ...comp });
    setEditingId(comp.id);
    setShowAdd(true);
  };

  const handleSubmit = () => {
    if (!project || !form.name.trim()) return;
    const components = editingId
      ? project.components.map(c => c.id === editingId ? form : c)
      : [...project.components, form];
    const updated = { ...project, components };
    setProject(updated);
    saveProject(updated);
    setShowAdd(false);
    setEditingId(null);
    setForm(blankComp());
  };

  const deleteComp = (id: string) => {
    if (!project) return;
    const updated = { ...project, components: project.components.filter(c => c.id !== id) };
    setProject(updated);
    saveProject(updated);
  };

  const addSpec = () => {
    if (!specKey.trim()) return;
    setForm(f => ({ ...f, specs: { ...f.specs, [specKey.trim()]: specVal.trim() } }));
    setSpecKey(''); setSpecVal('');
  };

  const removeSpec = (key: string) => {
    setForm(f => { const s = { ...f.specs }; delete s[key]; return { ...f, specs: s }; });
  };

  const totalCost = project?.components.reduce((s, c) => s + c.estimatedCost * c.quantity, 0) ?? 0;

  const TYPE_COLORS: Record<string, string> = {
    controller: 'cyan', sensor: 'blue', actuator: 'green', driver: 'yellow',
    mechanical: 'slate', power: 'red', communication: 'cyan', other: 'slate',
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Package size={20} className="text-cyan-400" /> Component Lab
          </h2>
          <p className="text-sm text-slate-500">{project?.name ?? 'No project selected'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={() => { setShowAdd(true); setEditingId(null); setForm(blankComp()); }}>
            Add Component
          </Button>
          {project && (
            <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => navigate(`/wiring?id=${project.id}`)}>
              Wiring Studio
            </Button>
          )}
        </div>
      </div>

      {!project ? (
        <Alert type="warning">No project loaded. Navigate here from AI Designer or Robot Library.</Alert>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Card className="p-3 text-center">
              <div className="text-2xl font-bold text-cyan-400">{project.components.length}</div>
              <div className="text-xs text-slate-500">Components</div>
            </Card>
            <Card className="p-3 text-center">
              <div className="text-2xl font-bold text-green-400">₹{totalCost}</div>
              <div className="text-xs text-slate-500">Estimated Total</div>
            </Card>
            <Card className="p-3 text-center">
              <div className="text-2xl font-bold text-blue-400">
                {project.components.reduce((s, c) => s + c.quantity, 0)}
              </div>
              <div className="text-xs text-slate-500">Total Units</div>
            </Card>
          </div>

          <Alert type="warning" title="Cost Disclaimer">
            All prices are market estimates for India (Nov 2026). Verify with current vendor prices before purchasing.
          </Alert>

          {/* Add/Edit form */}
          {showAdd && (
            <Card className="p-5 border-cyan-500/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white">{editingId ? 'Edit Component' : 'Add Component'}</h3>
                <button onClick={() => { setShowAdd(false); setEditingId(null); }} className="text-slate-600 hover:text-slate-300">
                  <X size={16} />
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. HC-SR04 Ultrasonic Sensor"
                    className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500/50">
                    {COMPONENT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Quantity</label>
                  <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: +e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500/50" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Unit Cost (₹)</label>
                  <input type="number" min="0" value={form.estimatedCost} onChange={e => setForm(f => ({ ...f, estimatedCost: +e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500/50" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Notes</label>
                  <input value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Optional notes..."
                    className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50" />
                </div>
                {/* Specs */}
                <div className="md:col-span-2">
                  <label className="text-xs text-slate-500 mb-1 block">Specifications</label>
                  <div className="flex gap-2 mb-2">
                    <input value={specKey} onChange={e => setSpecKey(e.target.value)} placeholder="Key (e.g. Voltage)"
                      className="flex-1 px-3 py-1.5 text-xs bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50" />
                    <input value={specVal} onChange={e => setSpecVal(e.target.value)} placeholder="Value (e.g. 5V)"
                      className="flex-1 px-3 py-1.5 text-xs bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50" />
                    <Button variant="secondary" size="sm" onClick={addSpec}>+</Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(form.specs).map(([k, v]) => (
                      <span key={k} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-white/5 rounded text-slate-400 font-mono">
                        {k}: {v}
                        <button onClick={() => removeSpec(k)} className="text-slate-700 hover:text-red-400"><X size={10} /></button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" size="sm" onClick={() => { setShowAdd(false); setEditingId(null); }}>Cancel</Button>
                <Button size="sm" icon={<Save size={14} />} onClick={handleSubmit}>
                  {editingId ? 'Update' : 'Add'}
                </Button>
              </div>
            </Card>
          )}

          {/* Component list */}
          <div className="space-y-2">
            {project.components.length === 0 ? (
              <Card className="p-8 text-center">
                <Package size={28} className="text-slate-700 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No components. Add from above or use a template.</p>
              </Card>
            ) : (
              project.components.map(comp => (
                <Card key={comp.id} className="p-4 flex items-start gap-4">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    comp.type === 'controller' ? 'bg-cyan-400' :
                    comp.type === 'sensor' ? 'bg-blue-400' :
                    comp.type === 'actuator' ? 'bg-green-400' :
                    comp.type === 'power' ? 'bg-red-400' :
                    comp.type === 'driver' ? 'bg-yellow-400' : 'bg-slate-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-white">{comp.name}</span>
                      <Badge variant={(TYPE_COLORS[comp.type] ?? 'slate') as 'cyan' | 'blue' | 'green' | 'yellow' | 'red' | 'slate'}>
                        {comp.type}
                      </Badge>
                      <span className="text-xs text-slate-600">×{comp.quantity}</span>
                    </div>
                    {comp.notes && <p className="text-xs text-slate-600 mb-1">{comp.notes}</p>}
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(comp.specs).map(([k, v]) => (
                        <span key={k} className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded text-slate-600 font-mono">{k}: {v}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-bold text-cyan-400 font-mono">₹{comp.estimatedCost * comp.quantity}</div>
                      {comp.quantity > 1 && <div className="text-[10px] text-slate-700">₹{comp.estimatedCost} each</div>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(comp)} className="p-1.5 text-slate-600 hover:text-cyan-400 hover:bg-white/5 rounded transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => deleteComp(comp.id)} className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-white/5 rounded transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Total */}
          {project.components.length > 0 && (
            <Card className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-400">
                <AlertTriangle size={14} className="text-yellow-500" />
                <span className="text-xs">Estimated project cost (components only)</span>
              </div>
              <div className="text-xl font-bold text-cyan-400 font-mono">₹{totalCost}</div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default ComponentLab;
