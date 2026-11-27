import React, { useState, useEffect } from 'react';
import { ShieldCheck, ChevronRight, AlertTriangle, CheckCircle2, Info, XCircle, RefreshCw } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getProject, saveProject } from '../store/projectStore';
import { Card, Badge, Button, Alert } from '../components/ui';
import type { RobotProject, ValidationResult } from '../types';

function runValidation(project: RobotProject): ValidationResult[] {
  const results: ValidationResult[] = [];
  const components = project.components;

  const hasCtrl = components.some(c => c.type === 'controller');
  const hasPower = components.some(c => c.type === 'power');
  const hasDriver = components.some(c => c.type === 'driver');

  // ---- Controller checks ----
  results.push({
    id: 'ctrl-present',
    category: 'software',
    severity: hasCtrl ? 'pass' : 'error',
    title: 'Controller defined',
    message: hasCtrl ? 'A microcontroller is present in the BOM.' : 'No controller found. Add an ESP32, Arduino, or similar.',
    recommendation: hasCtrl ? undefined : 'Add a controller to the Component Lab.',
  });

  // ---- Power checks ----
  results.push({
    id: 'power-present',
    category: 'electrical',
    severity: hasPower ? 'pass' : 'error',
    title: 'Power source defined',
    message: hasPower ? 'Power source present.' : 'No power source (battery/PSU) found in BOM.',
    recommendation: hasPower ? undefined : 'Add a battery or power supply to Component Lab.',
  });

  // ---- Motor driver ----
  if (project.category === 'mobile' || project.category === 'arm' || project.category === 'industrial') {
    results.push({
      id: 'driver-present',
      category: 'electrical',
      severity: hasDriver ? 'pass' : 'warning',
      title: 'Motor driver present',
      message: hasDriver ? 'Motor driver found.' : 'No motor driver found. Direct motor connection to microcontroller GPIO is dangerous.',
      recommendation: hasDriver ? undefined : 'Add L298N, L293D, or TB6612FNG motor driver.',
    });
  }

  // ---- Voltage warning for HC-SR04 ----
  const hasUltrasonic = components.some(c => c.name.toLowerCase().includes('hc-sr04') || c.name.toLowerCase().includes('ultrasonic'));
  const hasEsp32 = components.some(c => c.name.toLowerCase().includes('esp32'));
  if (hasUltrasonic && hasEsp32) {
    results.push({
      id: 'voltage-divider',
      category: 'electrical',
      severity: 'warning',
      title: 'HC-SR04 + ESP32 voltage mismatch',
      message: 'HC-SR04 ECHO pin outputs 5V. ESP32 GPIO is 3.3V tolerant. Direct connection may damage ESP32.',
      recommendation: 'Use a resistor voltage divider (1kΩ / 2kΩ) or logic level shifter on the ECHO line.',
    });
  }

  // ---- Li-Ion / LiPo safety ----
  const hasLipo = components.some(c =>
    c.type === 'power' && (c.name.toLowerCase().includes('lipo') || c.name.toLowerCase().includes('li-ion') || c.name.toLowerCase().includes('18650'))
  );
  if (hasLipo) {
    results.push({
      id: 'battery-safety',
      category: 'safety',
      severity: 'warning',
      title: 'Li-Ion / LiPo battery safety',
      message: 'Lithium batteries require proper BMS/protection circuit to prevent over-charge, over-discharge, and short-circuit.',
      recommendation: 'Use a battery with built-in protection circuit (PCM) or add a separate BMS module.',
    });
  }

  // ---- Architecture defined ----
  results.push({
    id: 'arch-defined',
    category: 'software',
    severity: project.architecture ? 'pass' : 'warning',
    title: 'System architecture defined',
    message: project.architecture ? 'Architecture description is present.' : 'No architecture description. Use AI Designer to generate one.',
  });

  // ---- Requirements ----
  results.push({
    id: 'reqs-defined',
    category: 'mechanical',
    severity: project.requirements.length > 0 ? 'pass' : 'info',
    title: 'Engineering requirements',
    message: project.requirements.length > 0
      ? `${project.requirements.length} requirement(s) defined.`
      : 'No requirements specified. Good engineering starts with clear requirements.',
    recommendation: project.requirements.length === 0 ? 'Use AI Designer to auto-generate requirements.' : undefined,
  });

  // ---- Code generated ----
  results.push({
    id: 'code-generated',
    category: 'software',
    severity: project.generatedCode ? 'pass' : 'info',
    title: 'Starter code generated',
    message: project.generatedCode ? 'Starter code has been generated for this project.' : 'No code generated yet. Visit the Code Generator.',
    recommendation: project.generatedCode ? undefined : 'Use Code Generator to create starter firmware.',
  });

  // ---- Cost estimate ----
  const totalCost = components.reduce((s, c) => s + c.estimatedCost * c.quantity, 0);
  results.push({
    id: 'cost-info',
    category: 'mechanical',
    severity: 'info',
    title: 'Estimated component cost',
    message: `Total BOM estimate: ₹${totalCost}. This is for components only — tools, PCBs, 3D printing, and labour are excluded.`,
  });

  return results;
}

const SEVERITY_CONFIG = {
  pass: { icon: <CheckCircle2 size={16} />, color: 'text-green-400', bg: 'bg-green-900/20', border: 'border-green-500/20', label: 'Pass' },
  warning: { icon: <AlertTriangle size={16} />, color: 'text-yellow-400', bg: 'bg-yellow-900/15', border: 'border-yellow-500/20', label: 'Warning' },
  error: { icon: <XCircle size={16} />, color: 'text-red-400', bg: 'bg-red-900/15', border: 'border-red-500/20', label: 'Error' },
  info: { icon: <Info size={16} />, color: 'text-blue-400', bg: 'bg-blue-900/15', border: 'border-blue-500/20', label: 'Info' },
};

const CATEGORY_BADGE: Record<string, string> = {
  electrical: 'yellow', mechanical: 'slate', software: 'cyan', safety: 'red',
};

const Validation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('id');
  const [project, setProject] = useState<RobotProject | null>(null);
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [ran, setRan] = useState(false);

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId);
      if (p) {
        setProject(p);
        if (p.validationResults.length > 0) {
          setResults(p.validationResults);
          setRan(true);
        }
      }
    }
  }, [projectId]);

  const handleRun = () => {
    if (!project) return;
    const r = runValidation(project);
    setResults(r);
    setRan(true);
    saveProject({ ...project, validationResults: r });
  };

  const summary = {
    pass: results.filter(r => r.severity === 'pass').length,
    warning: results.filter(r => r.severity === 'warning').length,
    error: results.filter(r => r.severity === 'error').length,
    info: results.filter(r => r.severity === 'info').length,
  };

  const overallStatus = summary.error > 0 ? 'error' : summary.warning > 0 ? 'warning' : ran ? 'pass' : 'info';

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <ShieldCheck size={20} className="text-cyan-400" /> Engineering Validation
          </h2>
          <p className="text-sm text-slate-500">{project?.name ?? 'No project selected'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={handleRun} disabled={!project}>
            Run Checks
          </Button>
          {project && (
            <Button size="sm" icon={<ChevronRight size={14} />} onClick={() => navigate(`/report?id=${project.id}`)}>
              Generate Report
            </Button>
          )}
        </div>
      </div>

      <Alert type="info" title="About Validation">
        This is an automated rule-based check — not a certified engineering review. 
        Results flag common issues but cannot replace expert review or hardware testing.
      </Alert>

      {!project ? (
        <Alert type="warning">No project loaded. Navigate here from AI Designer or Robot Library.</Alert>
      ) : !ran ? (
        <Card className="p-12 text-center">
          <ShieldCheck size={40} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-500 text-sm mb-4">Click "Run Checks" to validate your project design.</p>
          <Button icon={<ShieldCheck size={16} />} onClick={handleRun}>Run Validation</Button>
        </Card>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(['pass', 'warning', 'error', 'info'] as const).map(sev => {
              const c = SEVERITY_CONFIG[sev];
              return (
                <div key={sev} className={`rounded-xl border ${c.border} ${c.bg} p-3 text-center`}>
                  <div className={`text-2xl font-bold ${c.color}`}>{summary[sev]}</div>
                  <div className={`text-xs ${c.color} opacity-70 capitalize`}>{c.label}</div>
                </div>
              );
            })}
          </div>

          {/* Overall */}
          <div className={`rounded-xl border p-4 flex items-center gap-3 ${SEVERITY_CONFIG[overallStatus].bg} ${SEVERITY_CONFIG[overallStatus].border}`}>
            <span className={SEVERITY_CONFIG[overallStatus].color}>{SEVERITY_CONFIG[overallStatus].icon}</span>
            <div>
              <div className={`text-sm font-semibold ${SEVERITY_CONFIG[overallStatus].color}`}>
                {overallStatus === 'pass' ? 'All checks passed' : overallStatus === 'warning' ? 'Warnings detected — review before build' : overallStatus === 'error' ? 'Errors found — fix before proceeding' : 'Information only'}
              </div>
              <div className="text-xs text-slate-500">
                {summary.pass} passed · {summary.warning} warnings · {summary.error} errors · {summary.info} info
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-2">
            {results.map(result => {
              const c = SEVERITY_CONFIG[result.severity];
              return (
                <div key={result.id} className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
                  <div className="flex items-start gap-3">
                    <span className={`flex-shrink-0 mt-0.5 ${c.color}`}>{c.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-sm font-semibold ${c.color}`}>{result.title}</span>
                        <Badge variant={(CATEGORY_BADGE[result.category] ?? 'slate') as 'yellow' | 'cyan' | 'red' | 'slate'} size="sm">
                          {result.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{result.message}</p>
                      {result.recommendation && (
                        <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                          <span className="text-cyan-500 flex-shrink-0">→</span>
                          {result.recommendation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Validation;
