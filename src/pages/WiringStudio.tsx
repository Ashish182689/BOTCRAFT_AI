import React, { useState, useEffect, useRef } from 'react';
import { Zap, ChevronRight, Info } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getProject } from '../store/projectStore';
import { Card, Button, Alert } from '../components/ui';
import type { RobotProject } from '../types';

interface WireNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

interface WireEdge {
  id: string;
  from: string;
  to: string;
  color: string;
  label?: string;
}

function buildRoverWiring(): { nodes: WireNode[]; edges: WireEdge[] } {
  const nodes: WireNode[] = [
    { id: 'esp32', label: 'ESP32\nDevKit', x: 300, y: 180, color: '#0369a1' },
    { id: 'hcsr04', label: 'HC-SR04\nSensor', x: 300, y: 60, color: '#1e40af' },
    { id: 'l298n', label: 'L298N\nDriver', x: 480, y: 180, color: '#065f46' },
    { id: 'motorL', label: 'Motor L', x: 480, y: 60, color: '#14532d' },
    { id: 'motorR', label: 'Motor R', x: 480, y: 300, color: '#14532d' },
    { id: 'battery', label: '7.4V\nBattery', x: 120, y: 180, color: '#7f1d1d' },
    { id: 'regulator', label: '5V Reg\n(AMS1117)', x: 120, y: 60, color: '#451a03' },
  ];
  const edges: WireEdge[] = [
    { id: 'e1', from: 'battery', to: 'regulator', color: '#f59e0b', label: '+7.4V' },
    { id: 'e2', from: 'regulator', to: 'esp32', color: '#f59e0b', label: '+5V VCC' },
    { id: 'e3', from: 'battery', to: 'l298n', color: '#f59e0b', label: '+7.4V Motor' },
    { id: 'e4', from: 'esp32', to: 'hcsr04', color: '#60a5fa', label: 'TRIG GPIO5' },
    { id: 'e5', from: 'hcsr04', to: 'esp32', color: '#a78bfa', label: 'ECHO GPIO18' },
    { id: 'e6', from: 'esp32', to: 'l298n', color: '#22d3ee', label: 'IN1-4 GPIO' },
    { id: 'e7', from: 'l298n', to: 'motorL', color: '#4ade80', label: 'OUT1/OUT2' },
    { id: 'e8', from: 'l298n', to: 'motorR', color: '#4ade80', label: 'OUT3/OUT4' },
  ];
  return { nodes, edges };
}

function hasConfirmedRoverHardware(project: RobotProject): boolean {
  const hasComponent = (type: string, namePattern: RegExp) =>
    project.components.some(component =>
      component.type === type && namePattern.test(component.name)
    );

  const hasDriveMotorPair = project.components.some(component =>
    component.type === 'actuator' &&
    component.quantity >= 2 &&
    /\b(?:DC|TT)\s+Gear\s+Motor\b|\bTT\s+Motor\b/i.test(component.name)
  );
  const hasSevenPointFourVoltSupply = project.components.some(component =>
    component.type === 'power' &&
    /7\.4\s*V/i.test(`${component.name} ${component.specs?.Voltage ?? ''}`)
  );

  return project.category === 'mobile' &&
    hasComponent('controller', /\bESP32\b/i) &&
    hasComponent('sensor', /\bHC[- ]?SR04\b/i) &&
    hasComponent('driver', /\bL298N\b/i) &&
    hasDriveMotorPair &&
    hasSevenPointFourVoltSupply;
}

const WiringStudio: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [project, setProject] = useState<RobotProject | null>(null);
  const [resolvedProjectId, setResolvedProjectId] = useState<string | null>();
  const [wiringState, setWiringState] = useState<
    'checking' | 'demo' | 'available' | 'unsupported' | 'not-found'
  >('checking');
  const [nodes, setNodes] = useState<WireNode[]>([]);
  const [edges, setEdges] = useState<WireEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setProject(null);
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    setDraggingNode(null);

    if (projectId === null) {
      setWiringState('demo');
      const { nodes: demoNodes, edges: demoEdges } = buildRoverWiring();
      setNodes(demoNodes);
      setEdges(demoEdges);
      setResolvedProjectId(null);
      return;
    }

    const savedProject = projectId.trim() ? getProject(projectId) : null;
    if (!savedProject) {
      setWiringState('not-found');
      setResolvedProjectId(projectId);
      return;
    }

    setProject(savedProject);
    if (!hasConfirmedRoverHardware(savedProject)) {
      setWiringState('unsupported');
      setResolvedProjectId(projectId);
      return;
    }

    setWiringState('available');
    const { nodes: roverNodes, edges: roverEdges } = buildRoverWiring();
    setNodes(roverNodes);
    setEdges(roverEdges);
    setResolvedProjectId(projectId);
  }, [projectId]);

  useEffect(() => {
    if (!canvasRef.current || nodes.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = 'rgba(34,211,238,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Draw edges
    edges.forEach(edge => {
      const from = nodes.find(n => n.id === edge.from);
      const to = nodes.find(n => n.id === edge.to);
      if (!from || !to) return;
      ctx.beginPath();
      ctx.strokeStyle = edge.color + 'cc';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      // Orthogonal routing
      const mx = (from.x + to.x) / 2;
      ctx.moveTo(from.x + 50, from.y + 20);
      ctx.lineTo(mx, from.y + 20);
      ctx.lineTo(mx, to.y + 20);
      ctx.lineTo(to.x, to.y + 20);
      ctx.stroke();
      ctx.setLineDash([]);
      // Label
      if (edge.label) {
        ctx.font = '9px JetBrains Mono, monospace';
        ctx.fillStyle = edge.color + 'aa';
        ctx.textAlign = 'center';
        ctx.fillText(edge.label, mx, Math.min(from.y, to.y) + 15);
      }
    });

    // Draw nodes
    nodes.forEach(node => {
      const isSelected = node.id === selectedNode;
      const W = 80, H = 46;
      ctx.beginPath();
      ctx.roundRect(node.x - W / 2, node.y - H / 2 + 20, W, H, 6);
      ctx.fillStyle = node.color;
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#22d3ee' : node.color + '99';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();
      ctx.fillStyle = isSelected ? '#fff' : '#93c5fd';
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = node.label.split('\n');
      lines.forEach((line, i) => {
        ctx.fillText(line, node.x, node.y + 20 + (i - (lines.length - 1) / 2) * 12);
      });
      // Port dots
      ctx.fillStyle = '#22d3ee88';
      ctx.beginPath(); ctx.arc(node.x + W / 2, node.y + 20, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(node.x - W / 2, node.y + 20, 3, 0, Math.PI * 2); ctx.fill();
    });
  }, [nodes, edges, selectedNode]);

  const getNodeAt = (x: number, y: number) => {
    return nodes.find(n => {
      const W = 40, H = 23;
      return x >= n.x - W && x <= n.x + W && y >= n.y - H + 20 && y <= n.y + H + 20;
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const node = getNodeAt(x, y);
    if (node) {
      setSelectedNode(node.id);
      setDraggingNode(node.id);
      setDragOffset({ x: x - node.x, y: y - node.y });
    } else {
      setSelectedNode(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingNode) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffset.x;
    const y = e.clientY - rect.top - dragOffset.y;
    setNodes(ns => ns.map(n => n.id === draggingNode ? { ...n, x, y } : n));
  };

  const handleMouseUp = () => setDraggingNode(null);

  const selectedNodeObj = nodes.find(n => n.id === selectedNode);
  const connectedEdges = edges.filter(e => e.from === selectedNode || e.to === selectedNode);
  const currentWiringState = resolvedProjectId === projectId ? wiringState : 'checking';
  const currentProject = resolvedProjectId === projectId ? project : null;
  const canShowWiring = currentWiringState === 'demo' || currentWiringState === 'available';

  const pinoutInfo: Record<string, string[]> = {
    esp32: ['GPIO5 → TRIG (HC-SR04)', 'GPIO18 → ECHO (HC-SR04)', 'GPIO26 → IN1 (L298N)', 'GPIO27 → IN2 (L298N)', 'GPIO14 → IN3 (L298N)', 'GPIO12 → IN4 (L298N)', 'VIN ← +5V (from regulator)', 'GND → Common GND'],
    hcsr04: ['VCC → +5V', 'TRIG ← GPIO5 (ESP32)', 'ECHO → GPIO18 (ESP32) [via divider!]', 'GND → Common GND'],
    l298n: ['VCC (motor) ← +7.4V (battery)', 'VCC (logic) ← +5V', 'IN1-4 ← GPIO26,27,14,12', 'OUT1/2 → Motor L', 'OUT3/4 → Motor R', 'GND → Common GND'],
    battery: ['+7.4V → L298N VCC', '+7.4V → AMS1117 input', 'GND → Common GND'],
    regulator: ['IN ← +7.4V (battery)', 'OUT → +5V to ESP32 VIN and HC-SR04'],
    motorL: ['M+ ← OUT1 (L298N)', 'M- ← OUT2 (L298N)'],
    motorR: ['M+ ← OUT3 (L298N)', 'M- ← OUT4 (L298N)'],
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Zap size={20} className="text-cyan-400" /> Wiring Studio
          </h2>
          <p className="text-sm text-slate-500">
            {currentProject?.name ?? (currentWiringState === 'not-found' ? 'Project not found' : currentWiringState === 'checking' ? 'Loading project…' : 'Obstacle-Avoiding Rover — Demo Wiring')}
          </p>
        </div>
        {currentProject && (
          <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => navigate(`/codegen?id=${currentProject.id}`)}>
            Code Generator
          </Button>
        )}
      </div>

      {currentWiringState === 'unsupported' && (
        <Alert type="info">
          Project-specific wiring is not available yet. Configure and verify the hardware components before generating a wiring diagram.
        </Alert>
      )}

      {currentWiringState === 'not-found' && (
        <Alert type="warning" title="Project not found">
          This project ID is invalid or the project is no longer available. Select an existing project from the Robot Library.
        </Alert>
      )}

      {canShowWiring && (
        <>
          <Alert type="warning" title="Electrical Safety Notice">
            Always double-check wiring against component datasheets before powering on.
            HC-SR04 ECHO pin outputs 5V — use a voltage divider or level shifter before connecting to ESP32 (3.3V GPIO).
          </Alert>

          <div className="grid lg:grid-cols-4 gap-4">
        {/* Canvas */}
        <div className="lg:col-span-3">
          <Card className="p-0 overflow-hidden">
            <div className="flex items-center gap-3 px-3 py-2 border-b border-white/5 text-xs text-slate-600">
              <Zap size={12} className="text-yellow-500" />
              Drag components to rearrange • Click to inspect
            </div>
            <canvas
              ref={canvasRef}
              width={660}
              height={380}
              className="w-full block"
              style={{ background: '#060a14', cursor: draggingNode ? 'grabbing' : 'default' }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
          </Card>
        </div>

        {/* Inspector */}
        <div className="space-y-3">
          {selectedNodeObj ? (
            <>
              <Card className="p-4 border-cyan-500/20">
                <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Selected</div>
                <div className="text-sm font-bold text-white mb-3">{selectedNodeObj.label.replace('\n', ' ')}</div>
                <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Connections ({connectedEdges.length})</div>
                <div className="space-y-1">
                  {connectedEdges.map(e => (
                    <div key={e.id} className="flex items-center gap-2">
                      <div className="w-2 h-0.5 rounded flex-shrink-0" style={{ background: e.color }} />
                      <span className="text-[10px] text-slate-500 truncate">{e.label}</span>
                    </div>
                  ))}
                </div>
              </Card>
              {pinoutInfo[selectedNodeObj.id] && (
                <Card className="p-4">
                  <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Pinout</div>
                  <div className="space-y-1">
                    {pinoutInfo[selectedNodeObj.id].map((p, i) => (
                      <div key={i} className="text-[10px] text-slate-500 font-mono leading-relaxed">{p}</div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          ) : (
            <Card className="p-4">
              <div className="text-xs text-slate-700">Click a component to see its connections and pinout.</div>
            </Card>
          )}

          {/* Wire colour legend */}
          <Card className="p-4">
            <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">Wire Colours</div>
            <div className="space-y-1.5">
              {[
                { color: '#f59e0b', label: 'Power (+V)' },
                { color: '#22d3ee', label: 'Control / Data' },
                { color: '#60a5fa', label: 'Sensor TX' },
                { color: '#a78bfa', label: 'Sensor RX' },
                { color: '#4ade80', label: 'Motor Drive' },
                { color: '#94a3b8', label: 'GND' },
              ].map(w => (
                <div key={w.label} className="flex items-center gap-2">
                  <div className="w-6 h-1 rounded" style={{ background: w.color }} />
                  <span className="text-[10px] text-slate-500">{w.label}</span>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex items-start gap-2 text-[10px] text-slate-700">
            <Info size={11} className="flex-shrink-0 mt-0.5" />
            Wiring diagram is schematic only. Refer to component datasheets for exact pin numbers and ratings.
          </div>
        </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WiringStudio;
