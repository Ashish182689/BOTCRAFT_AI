import type { RobotProject, RobotTemplate, RobotCategory } from '../types';

const PROJECTS_KEY = 'botcraft_projects';

// ---- Project CRUD ----

export function getProjects(): RobotProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProject(project: RobotProject): void {
  const projects = getProjects();
  const idx = projects.findIndex(p => p.id === project.id);
  if (idx >= 0) {
    projects[idx] = { ...project, updatedAt: new Date().toISOString() };
  } else {
    projects.push(project);
  }
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function getProject(id: string): RobotProject | null {
  return getProjects().find(p => p.id === id) ?? null;
}

export function createNewProject(
  name: string,
  category: RobotCategory,
  description: string
): RobotProject {
  const now = new Date().toISOString();
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    tagline: '',
    category,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    description,
    requirements: [],
    architecture: '',
    controller: '',
    components: [],
    wiring: [],
    blueprint2d: null,
    generatedCode: '',
    validationResults: [],
    tags: [],
  };
}

// ---- Robot templates ----
export const ROBOT_TEMPLATES: RobotTemplate[] = [
  {
    id: 'obstacle-rover',
    name: 'Obstacle-Avoiding Rover',
    category: 'mobile',
    description:
      'A wheeled rover that uses an ultrasonic sensor to detect and avoid obstacles automatically. Perfect starter build for learning robotics.',
    difficulty: 'beginner',
    estimatedCost: 850,
    estimatedTime: '1–2 weekends',
    architecture:
      'ESP32 reads HC-SR04 ultrasonic sensor. When distance < 20 cm, it commands L298N motor driver to stop and turn. Two DC motors drive the chassis via differential steering.',
    components: [
      { id: 'c1', name: 'ESP32 DevKit v1', type: 'controller', quantity: 1, specs: { CPU: '240 MHz dual-core', Flash: '4 MB', WiFi: '802.11 b/g/n', GPIO: '34' }, estimatedCost: 350, notes: 'Main microcontroller' },
      { id: 'c2', name: 'HC-SR04 Ultrasonic Sensor', type: 'sensor', quantity: 1, specs: { Range: '2–400 cm', Accuracy: '±3 mm', Voltage: '5 V', Interface: 'GPIO trigger/echo' }, estimatedCost: 60, notes: 'Obstacle detection' },
      { id: 'c3', name: 'L298N Motor Driver', type: 'driver', quantity: 1, specs: { CurrentMax: '2 A per channel', Voltage: '5–35 V', Channels: '2', Logic: '5 V' }, estimatedCost: 80, notes: 'Controls both DC motors' },
      { id: 'c4', name: 'DC Gear Motor (TT Motor)', type: 'actuator', quantity: 2, specs: { Voltage: '3–6 V', RPM: '200 RPM', Torque: '0.4 kg·cm', Shaft: '2.0 mm D-type' }, estimatedCost: 80, notes: 'Drive motors — 2 pcs' },
      { id: 'c5', name: 'Robot Chassis Kit', type: 'mechanical', quantity: 1, specs: { Material: 'Acrylic', Size: '20×15 cm', Wheels: '65 mm rubber', Caster: 'Ball caster' }, estimatedCost: 150, notes: 'Includes wheels and caster' },
      { id: 'c6', name: '18650 Li-Ion Battery Pack (2S)', type: 'power', quantity: 1, specs: { Voltage: '7.4 V nominal', Capacity: '2000 mAh', Discharge: '10 C max', Connector: 'JST 2-pin' }, estimatedCost: 130, notes: 'Main power source' },
    ],
    tags: ['beginner', 'ESP32', 'obstacle-avoidance', 'mobile', 'autonomous'],
    featured: true,
  },
  {
    id: 'line-follower',
    name: 'Line Following Robot',
    category: 'mobile',
    description:
      'Uses IR sensors to follow a black line on a white surface. Classic intro to PID control.',
    difficulty: 'beginner',
    estimatedCost: 650,
    estimatedTime: '1 weekend',
    architecture:
      'Arduino Nano reads 5-channel IR sensor array. PID loop adjusts left/right motor speed via L298N to keep robot centred on the line.',
    components: [
      { id: 'c1', name: 'Arduino Nano', type: 'controller', quantity: 1, specs: { CPU: '16 MHz ATmega328P', Flash: '32 KB', GPIO: '22' }, estimatedCost: 180 },
      { id: 'c2', name: '5-Channel IR Sensor Array', type: 'sensor', quantity: 1, specs: { Voltage: '3.3–5 V', OutputType: 'Digital', Channels: '5' }, estimatedCost: 90 },
      { id: 'c3', name: 'L298N Motor Driver', type: 'driver', quantity: 1, specs: { CurrentMax: '2 A', Voltage: '5–35 V' }, estimatedCost: 80 },
      { id: 'c4', name: 'DC Gear Motor', type: 'actuator', quantity: 2, specs: { Voltage: '3–6 V', RPM: '200 RPM' }, estimatedCost: 80 },
      { id: 'c5', name: 'Robot Chassis', type: 'mechanical', quantity: 1, specs: { Material: 'Acrylic' }, estimatedCost: 120 },
      { id: 'c6', name: '7.4 V LiPo Battery', type: 'power', quantity: 1, specs: { Voltage: '7.4 V', Capacity: '1500 mAh' }, estimatedCost: 100 },
    ],
    tags: ['beginner', 'Arduino', 'line-following', 'PID', 'mobile'],
    featured: false,
  },
  {
    id: 'robotic-arm-3dof',
    name: '3-DoF Desktop Robotic Arm',
    category: 'arm',
    description:
      'A 3 degree-of-freedom desktop arm controlled via potentiometers or inverse kinematics. Great for learning servo control.',
    difficulty: 'intermediate',
    estimatedCost: 1800,
    estimatedTime: '2–3 weekends',
    architecture:
      'ESP32 controls 3 MG996R servos (base, shoulder, elbow). Position set by potentiometer readings or serial JSON commands. Inverse kinematics computed on-device.',
    components: [
      { id: 'c1', name: 'ESP32 DevKit v1', type: 'controller', quantity: 1, specs: { CPU: '240 MHz', GPIO: '34' }, estimatedCost: 350 },
      { id: 'c2', name: 'MG996R Servo Motor', type: 'actuator', quantity: 3, specs: { Torque: '9.4 kg·cm', Voltage: '4.8–7.2 V', Angle: '180°' }, estimatedCost: 600 },
      { id: 'c3', name: 'Potentiometer 10kΩ', type: 'sensor', quantity: 3, specs: { Resistance: '10 kΩ', Taper: 'Linear' }, estimatedCost: 30 },
      { id: 'c4', name: '3D-Printed Arm Structure', type: 'mechanical', quantity: 1, specs: { Material: 'PLA', Reach: '25 cm' }, estimatedCost: 200, notes: 'Assumed: STL files from Thingiverse' },
      { id: 'c5', name: '5V 10A Power Supply', type: 'power', quantity: 1, specs: { Voltage: '5 V', Current: '10 A' }, estimatedCost: 350 },
    ],
    tags: ['intermediate', 'ESP32', 'servos', 'arm', 'inverse-kinematics'],
    featured: false,
  },
  {
    id: 'drone-quadcopter',
    name: 'Mini Quadcopter Drone',
    category: 'aerial',
    description:
      'A 250 mm-class quadcopter with flight controller, ESCs, and brushless motors.',
    difficulty: 'advanced',
    estimatedCost: 6500,
    estimatedTime: '3–4 weekends',
    architecture:
      'F4 flight controller running Betaflight firmware. 4 BLHeli ESCs drive 2306 brushless motors. FPV camera optional. Controlled via 2.4 GHz RC transmitter.',
    components: [
      { id: 'c1', name: 'F4 Flight Controller', type: 'controller', quantity: 1, specs: { MCU: 'STM32F405', Gyro: 'MPU-6000', OSD: 'Integrated' }, estimatedCost: 1200 },
      { id: 'c2', name: '2306 Brushless Motor 2400KV', type: 'actuator', quantity: 4, specs: { KV: '2400', Voltage: '3–4S LiPo' }, estimatedCost: 1600 },
      { id: 'c3', name: 'BLHeli 30A ESC', type: 'driver', quantity: 4, specs: { Current: '30 A', Protocol: 'DShot600' }, estimatedCost: 1200 },
      { id: 'c4', name: '250 mm Carbon Fibre Frame', type: 'mechanical', quantity: 1, specs: { Size: '250 mm', Material: 'Carbon fibre' }, estimatedCost: 800 },
      { id: 'c5', name: '4S LiPo 1500 mAh', type: 'power', quantity: 1, specs: { Voltage: '14.8 V', Capacity: '1500 mAh', Discharge: '75 C' }, estimatedCost: 700 },
    ],
    tags: ['advanced', 'quadcopter', 'Betaflight', 'FPV', 'aerial'],
    featured: false,
  },
];

// ---- Seed demo data ----
export function seedDemoProject(): void {
  const existing = getProjects();
  if (existing.length > 0) return; // already seeded

  const template = ROBOT_TEMPLATES.find(t => t.id === 'obstacle-rover')!;
  const proj: RobotProject = {
    id: 'demo_rover_001',
    name: 'Obstacle-Avoiding Rover — MVP Demo',
    tagline: 'Autonomous wheeled rover with ESP32 & HC-SR04',
    category: 'mobile',
    status: 'in-progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    description: template.description,
    requirements: [
      'Avoid obstacles autonomously without manual control',
      'Operate for at least 30 minutes on a single charge',
      'Navigate in indoor environments with 10 cm clearance',
      'Provide status feedback via onboard LED',
    ],
    architecture: template.architecture,
    controller: 'ESP32 DevKit v1',
    components: template.components,
    wiring: [],
    blueprint2d: null,
    generatedCode: '',
    validationResults: [],
    tags: template.tags,
  };
  saveProject(proj);
}
