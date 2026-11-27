import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ChevronRight, RotateCcw, Eye, Info } from 'lucide-react';
import { getProject } from '../store/projectStore';
import { Card, Button, Alert } from '../components/ui';
import type { RobotProject } from '../types';

// Three.js-free 3D workshop using CSS 3D transforms for the MVP
// A proper Three.js / React Three Fiber scene can be added in Phase 2

const Workshop3D: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');
  const [project, setProject] = useState<RobotProject | null>(null);
  const [rotX, setRotX] = useState(-20);
  const [rotY, setRotY] = useState(30);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  const [selectedPart, setSelectedPart] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId);
      if (p) setProject(p);
    }
  }, [projectId]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setRotY(r => r + dx * 0.5);
    setRotX(r => Math.max(-60, Math.min(60, r - dy * 0.5)));
    setLastMouse({ x: e.clientX, y: e.clientY });
  };
  const handleMouseUp = () => setIsDragging(false);

  // Rover 3D parts
  const roverParts = [
    { id: 'chassis', label: 'Chassis', desc: 'Acrylic base, 20×15 cm', color: '#1e3a8a', w: 200, h: 12, d: 140, tx: 0, ty: 0, tz: 0 },
    { id: 'esp32', label: 'ESP32', desc: 'ESP32 DevKit v1 — main controller', color: '#0369a1', w: 55, h: 8, d: 25, tx: -20, ty: 12, tz: -15 },
    { id: 'l298n', label: 'L298N', desc: 'Motor driver — 2A per channel', color: '#065f46', w: 50, h: 14, d: 40, tx: 40, ty: 12, tz: 5 },
    { id: 'hcsr04', label: 'HC-SR04', desc: 'Ultrasonic — 2–400 cm range', color: '#1e40af', w: 45, h: 14, d: 15, tx: -5, ty: 12, tz: 68 },
    { id: 'battery', label: 'Battery', desc: '7.4V 2000mAh Li-Ion', color: '#7f1d1d', w: 60, h: 22, d: 30, tx: -20, ty: 12, tz: -50 },
    { id: 'motorL', label: 'Motor L', desc: 'TT Gear Motor — 200 RPM', color: '#14532d', w: 25, h: 20, d: 36, tx: -105, ty: -4, tz: 10 },
    { id: 'motorR', label: 'Motor R', desc: 'TT Gear Motor — 200 RPM', color: '#14532d', w: 25, h: 20, d: 36, tx: 105, ty: -4, tz: 10 },
    { id: 'wheelFL', label: 'Wheel FL', desc: '65mm rubber wheel', color: '#1a1a1a', w: 10, h: 50, d: 50, tx: -105, ty: -5, tz: 45, isWheel: true },
    { id: 'wheelRL', label: 'Wheel RL', desc: '65mm rubber wheel', color: '#1a1a1a', w: 10, h: 50, d: 50, tx: -105, ty: -5, tz: -25, isWheel: true },
    { id: 'wheelFR', label: 'Wheel FR', desc: '65mm rubber wheel', color: '#1a1a1a', w: 10, h: 50, d: 50, tx: 105, ty: -5, tz: 45, isWheel: true },
    { id: 'wheelRR', label: 'Wheel RR', desc: '65mm rubber wheel', color: '#1a1a1a', w: 10, h: 50, d: 50, tx: 105, ty: -5, tz: -25, isWheel: true },
  ];

  const activePart = roverParts.find(p => p.id === selectedPart);

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Eye size={20} className="text-cyan-400" /> 3D Workshop
          </h2>
          <p className="text-sm text-slate-500">{project?.name ?? 'Obstacle-Avoiding Rover — Demo'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => { setRotX(-20); setRotY(30); }}>
            Reset View
          </Button>
          {project && (
            <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => navigate(`/components?id=${project.id}`)}>
              Component Lab
            </Button>
          )}
        </div>
      </div>

      <Alert type="info">
        CSS 3D visualisation (MVP). Click parts to inspect. Drag to rotate. 
        Full Three.js scene with mesh rendering planned for Phase 2.
      </Alert>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* 3D Viewport */}
        <div className="lg:col-span-3">
          <Card className="h-[420px] overflow-hidden">
            <div
              className="w-full h-full relative select-none"
              style={{
                perspective: '800px',
                background: 'radial-gradient(ellipse at center, #0d1529 0%, #060a14 100%)',
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Grid floor */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'linear-gradient(rgba(34,211,238,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.04) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
              {/* 3D scene */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transformStyle: 'preserve-3d',
                  transform: `translate(-50%, -50%) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.1s',
                }}
              >
                {roverParts.map(part => (
                  <div
                    key={part.id}
                    onClick={(e) => { e.stopPropagation(); setSelectedPart(part.id === selectedPart ? null : part.id); }}
                    style={{
                      position: 'absolute',
                      width: part.w,
                      height: part.h,
                      transformStyle: 'preserve-3d',
                      transform: `translate3d(${part.tx - part.w / 2}px, ${-part.ty - part.h / 2}px, ${part.tz - part.d / 2}px)`,
                      cursor: 'pointer',
                    }}
                  >
                    {/* Top face */}
                    <div style={{
                      position: 'absolute',
                      width: part.w,
                      height: part.d,
                      background: part.color,
                      border: `1px solid ${part.id === selectedPart ? '#22d3ee' : part.color + '88'}`,
                      transform: `rotateX(90deg) translateZ(${-part.h / 2}px)`,
                      transformOrigin: 'top center',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, color: '#7dd3fc', fontFamily: 'monospace', textAlign: 'center',
                      lineHeight: 1.2, padding: '0 2px',
                      boxShadow: part.id === selectedPart ? '0 0 12px rgba(34,211,238,0.4)' : 'none',
                    }}>
                      {part.label}
                    </div>
                    {/* Front face */}
                    <div style={{
                      position: 'absolute',
                      width: part.w,
                      height: part.h,
                      background: part.color + 'cc',
                      border: `1px solid ${part.id === selectedPart ? '#22d3ee88' : part.color + '44'}`,
                      transform: `translateZ(${part.d / 2}px)`,
                    }} />
                    {/* Right face */}
                    <div style={{
                      position: 'absolute',
                      width: part.d,
                      height: part.h,
                      background: part.color + '99',
                      border: `1px solid ${part.color}44`,
                      transform: `rotateY(90deg) translateZ(${part.w / 2}px)`,
                      transformOrigin: 'left center',
                    }} />
                  </div>
                ))}
              </div>
              {/* Axes indicator */}
              <div className="absolute bottom-3 left-3 text-[10px] text-slate-700 font-mono">
                X:{Math.round(rotX)}° Y:{Math.round(rotY)}°
              </div>
              <div className="absolute top-3 right-3 text-[10px] text-slate-700">Drag to rotate</div>
            </div>
          </Card>
        </div>

        {/* Part inspector */}
        <div className="space-y-3">
          <Card className="p-4">
            <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Part Inspector</div>
            {activePart ? (
              <div>
                <div className="text-sm font-bold text-white mb-1">{activePart.label}</div>
                <div className="text-xs text-slate-500 mb-3">{activePart.desc}</div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">W</span>
                    <span className="text-slate-400 font-mono">{activePart.w} px</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">H</span>
                    <span className="text-slate-400 font-mono">{activePart.h} px</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">D</span>
                    <span className="text-slate-400 font-mono">{activePart.d} px</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-700">Click a part in the 3D view to inspect it.</p>
            )}
          </Card>
          <Card className="p-4">
            <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Parts List</div>
            <div className="space-y-1">
              {roverParts.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPart(p.id === selectedPart ? null : p.id)}
                  className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded transition-colors text-xs ${
                    p.id === selectedPart ? 'bg-cyan-900/30 text-cyan-300' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: p.color }} />
                  {p.label}
                </button>
              ))}
            </div>
          </Card>
          <div className="flex items-start gap-2 text-[10px] text-slate-700">
            <Info size={11} className="flex-shrink-0 mt-0.5" />
            3D model is schematic only. Dimensions are illustrative, not to scale.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Workshop3D;
