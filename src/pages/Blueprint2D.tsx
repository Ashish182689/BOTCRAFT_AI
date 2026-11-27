import React, { useState, useEffect, useRef } from 'react';
import {
  Move, ZoomIn, ZoomOut, RotateCcw, Download, ChevronRight,
  Info, Layers, Eye
} from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getProject, saveProject } from '../store/projectStore';
import { Card, Badge, Button, Alert } from '../components/ui';
import type { RobotProject, Blueprint2D } from '../types';

// Built-in blueprint data for the obstacle rover demo
function buildRoverBlueprint(): Blueprint2D {
  return {
    components: [
      { id: 'chassis', name: 'Chassis', x: 160, y: 140, width: 240, height: 160, color: '#1e3a5f' },
      { id: 'esp32', name: 'ESP32', x: 220, y: 175, width: 70, height: 45, color: '#0e4f7a' },
      { id: 'l298n', name: 'L298N Driver', x: 310, y: 175, width: 75, height: 50, color: '#1a3d5c' },
      { id: 'hcsr04', name: 'HC-SR04', x: 240, y: 100, width: 80, height: 30, color: '#0a3d62' },
      { id: 'motorL', name: 'Motor L', x: 125, y: 165, width: 50, height: 35, color: '#1b4332' },
      { id: 'motorR', name: 'Motor R', x: 385, y: 165, width: 50, height: 35, color: '#1b4332' },
      { id: 'battery', name: 'Battery 7.4V', x: 215, y: 230, width: 80, height: 40, color: '#3d1a1a' },
      { id: 'wheelFL', name: 'Wheel FL', x: 110, y: 148, width: 35, height: 22, color: '#2d2d2d' },
      { id: 'wheelFR', name: 'Wheel FR', x: 415, y: 148, width: 35, height: 22, color: '#2d2d2d' },
      { id: 'wheelRL', name: 'Wheel RL', x: 110, y: 190, width: 35, height: 22, color: '#2d2d2d' },
      { id: 'wheelRR', name: 'Wheel RR', x: 415, y: 190, width: 35, height: 22, color: '#2d2d2d' },
    ],
    connections: [
      { fromId: 'esp32', toId: 'l298n', color: '#22d3ee' },
      { fromId: 'esp32', toId: 'hcsr04', color: '#60a5fa' },
      { fromId: 'l298n', toId: 'motorL', color: '#4ade80' },
      { fromId: 'l298n', toId: 'motorR', color: '#4ade80' },
      { fromId: 'battery', toId: 'esp32', color: '#f59e0b' },
      { fromId: 'battery', toId: 'l298n', color: '#f59e0b' },
    ],
  };
}

function getDefaultBlueprint(project: RobotProject): Blueprint2D {
  if (project.id.includes('rover') || project.category === 'mobile') {
    return buildRoverBlueprint();
  }
  // Generic blueprint
  const comps = project.components.slice(0, 6).map((c, i) => ({
    id: c.id,
    name: c.name,
    x: 80 + (i % 3) * 170,
    y: 100 + Math.floor(i / 3) * 120,
    width: 120,
    height: 60,
    color: ['#0e4f7a', '#1a3d5c', '#1b4332', '#3d1a1a', '#2d1b4e', '#1a3d1a'][i % 6],
  }));
  const connections = comps.slice(1).map(c => ({ fromId: comps[0].id, toId: c.id, color: '#22d3ee' }));
  return { components: comps, connections };
}

const Blueprint2DPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [project, setProject] = useState<RobotProject | null>(null);
  const [blueprint, setBlueprint] = useState<Blueprint2D | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredComp, setHoveredComp] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId);
      if (p) {
        setProject(p);
        const bp = p.blueprint2d ?? getDefaultBlueprint(p);
        setBlueprint(bp);
        if (!p.blueprint2d) {
          saveProject({ ...p, blueprint2d: bp });
        }
      }
    }
  }, [projectId]);

  useEffect(() => {
    if (!blueprint || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Grid
    ctx.strokeStyle = 'rgba(34,211,238,0.06)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W / zoom; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H / zoom); ctx.stroke();
    }
    for (let y = 0; y < H / zoom; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W / zoom, y); ctx.stroke();
    }

    // Connections
    blueprint.connections.forEach(conn => {
      const from = blueprint.components.find(c => c.id === conn.fromId);
      const to = blueprint.components.find(c => c.id === conn.toId);
      if (!from || !to) return;
      const fx = from.x + from.width / 2;
      const fy = from.y + from.height / 2;
      const tx = to.x + to.width / 2;
      const ty = to.y + to.height / 2;
      ctx.beginPath();
      ctx.strokeStyle = conn.color + 'aa';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.moveTo(fx, fy);
      ctx.bezierCurveTo(fx, (fy + ty) / 2, tx, (fy + ty) / 2, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      // Arrow head
      const angle = Math.atan2(ty - fy, tx - fx);
      ctx.fillStyle = conn.color + 'aa';
      ctx.beginPath();
      ctx.moveTo(tx - 8 * Math.cos(angle - 0.3), ty - 8 * Math.sin(angle - 0.3));
      ctx.lineTo(tx, ty);
      ctx.lineTo(tx - 8 * Math.cos(angle + 0.3), ty - 8 * Math.sin(angle + 0.3));
      ctx.fill();
    });

    // Components
    blueprint.components.forEach(comp => {
      const isHovered = comp.id === hoveredComp;
      const radius = 6;
      ctx.beginPath();
      ctx.roundRect(comp.x, comp.y, comp.width, comp.height, radius);
      ctx.fillStyle = comp.color;
      ctx.fill();
      ctx.strokeStyle = isHovered ? '#22d3ee' : '#22d3ee44';
      ctx.lineWidth = isHovered ? 2 : 1;
      ctx.stroke();
      // Label
      ctx.fillStyle = isHovered ? '#ffffff' : '#93c5fd';
      ctx.font = `bold ${10 / zoom < 8 ? 8 : 10}px JetBrains Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(comp.name, comp.x + comp.width / 2, comp.y + comp.height / 2);
    });

    ctx.restore();
  }, [blueprint, zoom, pan, hoveredComp]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!blueprint || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left - pan.x) / zoom;
    const my = (e.clientY - rect.top - pan.y) / zoom;
    const hit = blueprint.components.find(
      c => mx >= c.x && mx <= c.x + c.width && my >= c.y && my <= c.y + c.height
    );
    setHoveredComp(hit?.id ?? null);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${project?.name ?? 'blueprint'}-2D.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Layers size={20} className="text-cyan-400" /> 2D Blueprint
          </h2>
          <p className="text-sm text-slate-500">{project?.name ?? 'No project selected'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleDownload}>Export PNG</Button>
          {project && (
            <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => navigate(`/workshop?id=${project.id}`)}>
              3D Workshop
            </Button>
          )}
        </div>
      </div>

      {!project ? (
        <Alert type="warning">
          No project selected. <a href="/library" className="text-cyan-400 underline">Choose a project</a> or start from the AI Designer.
        </Alert>
      ) : (
        <>
          <Alert type="info" title="Blueprint View">
            This is a schematic block diagram showing component placement and signal connections.
            Hover over components to highlight them. This is not a PCB layout.
          </Alert>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            {/* Legend */}
            <Card className="w-full flex-shrink-0 p-3 sm:w-40">
              <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                <Eye size={10} /> Legend
              </div>
              <div className="space-y-1.5">
                {[
                  { color: '#22d3ee', label: 'Data / Control' },
                  { color: '#60a5fa', label: 'Sensor Signal' },
                  { color: '#4ade80', label: 'Motor Drive' },
                  { color: '#f59e0b', label: 'Power' },
                ].map(l => (
                  <div key={l.label} className="flex items-center gap-2">
                    <div className="w-6 h-0.5 rounded" style={{ backgroundColor: l.color }} />
                    <span className="text-[10px] text-slate-500">{l.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-white/5 pt-2 text-[10px] text-slate-600">
                <div className="mb-1 font-semibold text-slate-500">Components</div>
                {blueprint?.components.map(c => (
                  <div key={c.id} className={`py-0.5 truncate ${hoveredComp === c.id ? 'text-cyan-400' : 'text-slate-700'}`}>
                    {c.name}
                  </div>
                ))}
              </div>
            </Card>

            {/* Canvas */}
            <Card className="min-w-0 flex-1 overflow-hidden p-0">
              {/* Toolbar */}
              <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
                <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
                  <ZoomIn size={15} />
                </button>
                <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.3))} className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
                  <ZoomOut size={15} />
                </button>
                <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
                  <RotateCcw size={15} />
                </button>
                <div className="text-xs text-slate-600 font-mono ml-1">{Math.round(zoom * 100)}%</div>
                <Move size={13} className="text-slate-700 ml-auto" />
                <span className="text-[10px] text-slate-700">Scroll to zoom</span>
              </div>
              <canvas
                ref={canvasRef}
                width={700}
                height={420}
                className="w-full"
                style={{ background: '#0a0f1e', cursor: hoveredComp ? 'pointer' : 'default', display: 'block' }}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => setHoveredComp(null)}
                onWheel={e => setZoom(z => Math.max(0.3, Math.min(3, z - e.deltaY * 0.001)))}
              />
            </Card>
          </div>

          {/* Component table */}
          <Card className="p-4">
            <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-3">Component Table</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-white/5">
                    {['Component', 'Type', 'Qty', 'Est. Cost (₹)', 'Key Specs'].map(h => (
                      <th key={h} className="text-left pb-2 pr-4 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {project.components.map(c => (
                    <tr key={c.id} className="text-slate-400 hover:text-slate-200 transition-colors">
                      <td className="py-2 pr-4 font-medium text-slate-300">{c.name}</td>
                      <td className="py-2 pr-4"><Badge variant="slate" size="sm">{c.type}</Badge></td>
                      <td className="py-2 pr-4">×{c.quantity}</td>
                      <td className="py-2 pr-4 text-cyan-400 font-mono">₹{c.estimatedCost * c.quantity}</td>
                      <td className="py-2 text-slate-600 truncate max-w-xs">
                        {Object.entries(c.specs).slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                      </td>
                    </tr>
                  ))}
                  <tr className="text-slate-300 font-semibold border-t border-white/5">
                    <td colSpan={3} className="py-2 pr-4">Total (Estimated)</td>
                    <td className="py-2 text-cyan-400 font-mono">
                      ₹{project.components.reduce((s, c) => s + c.estimatedCost * c.quantity, 0)}
                    </td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex items-start gap-2 mt-3 text-[10px] text-slate-700">
              <Info size={11} className="flex-shrink-0 mt-0.5" />
              Prices are market estimates (India, Nov 2026). Actual prices vary by vendor. Always verify before purchase.
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default Blueprint2DPage;
