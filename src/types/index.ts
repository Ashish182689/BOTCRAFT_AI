// Global types for BOTCRAFT AI

export type RobotCategory =
  | 'mobile'
  | 'arm'
  | 'humanoid'
  | 'aerial'
  | 'legged'
  | 'industrial';

export type ProjectStatus = 'draft' | 'in-progress' | 'complete';

export interface Component {
  id: string;
  name: string;
  type: string;
  quantity: number;
  specs: Record<string, string>;
  estimatedCost: number; // INR
  notes?: string;
}

export interface WiringConnection {
  id: string;
  from: string; // component id + pin
  to: string;
  color: string;
  label?: string;
}

export interface Blueprint2D {
  components: Array<{
    id: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
  }>;
  connections: Array<{
    fromId: string;
    toId: string;
    color: string;
  }>;
}

export interface RobotProject {
  id: string;
  name: string;
  tagline: string;
  category: RobotCategory;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  description: string;
  requirements: string[];
  architecture: string;
  controller: string;
  components: Component[];
  wiring: WiringConnection[];
  blueprint2d: Blueprint2D | null;
  generatedCode: string;
  validationResults: ValidationResult[];
  tags: string[];
}

export interface ValidationResult {
  id: string;
  category: 'electrical' | 'mechanical' | 'software' | 'safety';
  severity: 'pass' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  recommendation?: string;
}

export interface RobotTemplate {
  id: string;
  name: string;
  category: RobotCategory;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedCost: number;
  estimatedTime: string;
  components: Component[];
  architecture: string;
  tags: string[];
  featured?: boolean;
}
