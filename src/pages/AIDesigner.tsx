import React, { useState, useEffect } from 'react';
import {
  Bot, Sparkles, ChevronRight, Save, Plus, Trash2,
  Lightbulb, AlertTriangle, CheckCircle2, Cpu
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getProject, saveProject, createNewProject } from '../store/projectStore';
import { Card, Badge, Button, Alert } from '../components/ui';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../constants/nav';
import type { RobotProject, RobotCategory } from '../types';

// Rule-based local AI assistant
function generateArchitecture(category: RobotCategory, description: string, controller: string): string {
  const lc = description.toLowerCase();
  const ctrl = controller || 'ESP32';

  const baseMap: Record<RobotCategory, string> = {
    mobile: `${ctrl} acts as the central controller. Motor driver (L298N or TB6612FNG) drives DC gear motors for locomotion. Sensors (ultrasonic/IR) provide obstacle detection. Power: 7.4V Li-Ion battery with voltage regulator. Communication: WiFi/BLE (if ESP32).`,
    arm: `${ctrl} controls servo motors (MG996R or SG90) at each joint. PWM signals drive servo positions. Potentiometers or encoder feedback provide position sensing. Power supply: 5V regulated for servos. Optional: inverse kinematics computed on-device.`,
    humanoid: `${ctrl} coordinates multiple servo joints (minimum 12 DoF). IMU (MPU-6050) provides balance feedback. Servo driver board (PCA9685) expands PWM channels. Battery: 7.4V LiPo. Motion planned via pre-programmed gaits or serial commands.`,
    aerial: `Flight controller (F4/F7 running Betaflight) manages 4 brushless motors via ESCs. IMU provides stabilisation. RC receiver decodes pilot input. BEC provides 5V to flight controller. Optional: GPS, barometer for autonomous modes.`,
    legged: `${ctrl} coordinates leg servo groups. Each leg has 2–3 DoF servos. Tripod or wave gait algorithm computed on-device. IMU feedback for terrain adaptation. Power: 7.4V LiPo via PCA9685 servo driver.`,
    industrial: `${ctrl} interfaces with stepper motor drivers (A4988/DRV8825) for precision motion. Limit switches provide homing. G-code or serial JSON command protocol. Emergency stop circuit. 24V industrial power with 5V regulated for logic.`,
  };

  let arch = baseMap[category];
  if (lc.includes('autonomous') || lc.includes('avoid')) {
    arch += ' Obstacle avoidance handled by ultrasonic sensor pre-processing loop.';
  }
  if (lc.includes('camera') || lc.includes('vision')) {
    arch += ' [ESTIMATE] Camera module (OV2640) or Raspberry Pi camera for computer vision — verify compatibility.';
  }
  if (lc.includes('wifi') || lc.includes('remote')) {
    arch += ' WiFi-based remote control or telemetry via WebSocket server hosted on-device.';
  }
  return arch;
}

function suggestRequirements(description: string): string[] {
  const lc = description.toLowerCase();
  const req: string[] = [];
  if (lc.includes('avoid') || lc.includes('autonomous')) req.push('Navigate autonomously without manual intervention');
  if (lc.includes('battery') || lc.includes('portable')) req.push('Minimum 30 minutes runtime on a single charge');
  if (lc.includes('indoor')) req.push('Operate reliably in indoor environments with 10 cm obstacles');
  if (lc.includes('arm') || lc.includes('pick')) req.push('Pick and place objects up to 200g payload');
  if (lc.includes('camera') || lc.includes('see')) req.push('[ESTIMATE] Real-time video at minimum 15 FPS');
  if (lc.includes('wifi') || lc.includes('remote')) req.push('Wireless control range minimum 10 metres');
  if (req.length === 0) {
    req.push('Define specific performance metrics for this robot');
    req.push('Specify environmental operating conditions');
    req.push('Define power budget and runtime requirements');
  }
  return req;
}

const CATEGORIES: RobotCategory[] = ['mobile', 'arm', 'humanoid', 'aerial', 'legged', 'industrial'];

const AIDesigner: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');

  const [project, setProject] = useState<RobotProject | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<RobotCategory>('mobile');
  const [description, setDescription] = useState('');
  const [controller, setController] = useState('ESP32 DevKit v1');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [architecture, setArchitecture] = useState('');
  const [newReq, setNewReq] = useState('');
  const [saved, setSaved] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId);
      if (p) {
        setProject(p);
        setName(p.name);
        setCategory(p.category);
        setDescription(p.description);
        setController(p.controller || 'ESP32 DevKit v1');
        setRequirements(p.requirements);
        setArchitecture(p.architecture);
      }
    }
  }, [projectId]);

  const handleGenerate = () => {
    if (!description.trim()) return;
    setGenerating(true);
    setTimeout(() => {
      const arch = generateArchitecture(category, description, controller);
      const reqs = suggestRequirements(description);
      setArchitecture(arch);
      if (requirements.length === 0) setRequirements(reqs);
      setGenerating(false);
    }, 800);
  };

  const handleSave = () => {
    let proj = project;
    if (!proj) {
      proj = createNewProject(name || 'Unnamed Robot', category, description);
    }
    const updated: RobotProject = {
      ...proj,
      name: name || 'Unnamed Robot',
      category,
      description,
      controller,
      requirements,
      architecture,
      updatedAt: new Date().toISOString(),
    };
    saveProject(updated);
    setProject(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addRequirement = () => {
    if (!newReq.trim()) return;
    setRequirements(r => [...r, newReq.trim()]);
    setNewReq('');
  };

  const removeReq = (i: number) => setRequirements(r => r.filter((_, idx) => idx !== i));

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Bot size={20} className="text-cyan-400" /> AI Robot Designer
          </h2>
          <p className="text-sm text-slate-500">Describe your robot. The local rule engine will suggest architecture and requirements.</p>
        </div>
        <Button
          icon={saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
          variant={saved ? 'secondary' : 'primary'}
          onClick={handleSave}
        >
          {saved ? 'Saved!' : 'Save Project'}
        </Button>
      </div>

      <Alert type="info">
        <strong>Rule-based assistant active.</strong> This assistant uses local engineering rules — not an external AI model. 
        Generated text is an estimate. Verify all designs before hardware implementation.
      </Alert>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Basic info */}
        <Card className="p-5 space-y-4">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Project Info</h3>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Project Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Obstacle Avoiding Rover v1"
              className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Robot Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg border text-xs transition-all ${
                    category === cat
                      ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                      : 'border-white/5 text-slate-600 hover:border-white/15 hover:text-slate-400'
                  }`}
                >
                  <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
                  <span className="leading-tight text-center">{CATEGORY_LABELS[cat].split(' ').slice(-1)[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Controller</label>
            <select
              value={controller}
              onChange={e => setController(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500/50"
            >
              <option>ESP32 DevKit v1</option>
              <option>ESP32-S3</option>
              <option>Arduino Uno R3</option>
              <option>Arduino Nano</option>
              <option>Arduino Mega 2560</option>
              <option>Raspberry Pi 4</option>
              <option>Raspberry Pi Pico W</option>
              <option>STM32F4</option>
            </select>
          </div>
        </Card>

        {/* Description + generate */}
        <Card className="p-5 space-y-4">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Lightbulb size={13} className="text-yellow-400" /> Robot Concept
          </h3>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Describe your robot idea</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={5}
              placeholder="e.g. An autonomous obstacle-avoiding rover for indoor use with ESP32 controller. Should avoid objects, run for 30 mins, and be controllable via WiFi..."
              className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50 resize-none leading-relaxed"
            />
          </div>
          <Button
            icon={<Sparkles size={16} />}
            onClick={handleGenerate}
            loading={generating}
            disabled={!description.trim()}
            className="w-full justify-center"
          >
            {generating ? 'Generating...' : 'Generate Architecture & Requirements'}
          </Button>
          {generating && (
            <p className="text-[10px] text-slate-600 text-center">
              Running local rule engine... (not an external AI)
            </p>
          )}
        </Card>
      </div>

      {/* Architecture */}
      {architecture && (
        <Card className="p-5">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Cpu size={13} className="text-cyan-400" /> Generated Architecture
            <Badge variant="yellow" className="ml-auto">Estimate — verify before build</Badge>
          </h3>
          <textarea
            value={architecture}
            onChange={e => setArchitecture(e.target.value)}
            rows={5}
            className="w-full px-3 py-2 text-sm bg-[#131720] border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:border-cyan-500/50 resize-none leading-relaxed font-mono text-xs"
          />
          {architecture.includes('[ESTIMATE]') && (
            <div className="flex items-center gap-2 mt-2 text-xs text-yellow-500">
              <AlertTriangle size={13} /> Items marked [ESTIMATE] need independent verification.
            </div>
          )}
        </Card>
      )}

      {/* Requirements */}
      <Card className="p-5">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
          Engineering Requirements
        </h3>
        <div className="space-y-2 mb-3">
          {requirements.length === 0 ? (
            <p className="text-xs text-slate-700 italic">No requirements yet. Generate or add manually.</p>
          ) : (
            requirements.map((req, i) => (
              <div key={i} className="flex items-center gap-2 group">
                <CheckCircle2 size={14} className="text-cyan-500/60 flex-shrink-0" />
                <span className={`flex-1 text-xs ${req.includes('[ESTIMATE]') ? 'text-yellow-400/80' : 'text-slate-300'}`}>{req}</span>
                <button
                  onClick={() => removeReq(i)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-700 hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="flex gap-2">
          <input
            value={newReq}
            onChange={e => setNewReq(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addRequirement()}
            placeholder="Add a custom requirement..."
            className="flex-1 px-3 py-2 text-xs bg-[#131720] border border-white/10 rounded-lg text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50"
          />
          <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={addRequirement}>
            Add
          </Button>
        </div>
      </Card>

      {/* Next step */}
      {project && (
        <div className="flex justify-end">
          <Button icon={<ChevronRight size={16} />} onClick={() => navigate(`/blueprint?id=${project.id}`)}>
            Continue to 2D Blueprint
          </Button>
        </div>
      )}
    </div>
  );
};

export default AIDesigner;
