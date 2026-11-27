import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import Dashboard from './pages/Dashboard';
import RobotLibrary from './pages/RobotLibrary';
import AIDesigner from './pages/AIDesigner';
import Blueprint2DPage from './pages/Blueprint2D';
import Workshop3D from './pages/Workshop3D';
import ComponentLab from './pages/ComponentLab';
import WiringStudio from './pages/WiringStudio';
import CodeGenerator from './pages/CodeGenerator';
import Validation from './pages/Validation';
import PDFReport from './pages/PDFReport';

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Overview of your robotics projects' },
  '/library': { title: 'Robot Library', subtitle: 'Templates and starter designs' },
  '/designer': { title: 'AI Robot Designer', subtitle: 'Rule-based engineering assistant' },
  '/blueprint': { title: '2D Blueprint', subtitle: 'Schematic block diagram' },
  '/workshop': { title: '3D Workshop', subtitle: 'Interactive 3D visualisation' },
  '/components': { title: 'Component Lab', subtitle: 'Bill of materials management' },
  '/wiring': { title: 'Wiring Studio', subtitle: 'Connection and pinout diagrams' },
  '/codegen': { title: 'Code Generator', subtitle: 'Starter firmware for ESP32 / Arduino' },
  '/validation': { title: 'Engineering Validation', subtitle: 'Automated design checks' },
  '/report': { title: 'PDF Report', subtitle: 'Downloadable project documentation' },
};

const AppShell: React.FC = () => {
  const path = window.location.pathname;
  const meta = PAGE_META[path] ?? { title: 'BOTCRAFT AI', subtitle: '' };

  return (
    <div className="flex h-screen h-dvh w-full overflow-hidden bg-[#0a0f1e]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar title={meta.title} subtitle={meta.subtitle} />
        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/library" element={<RobotLibrary />} />
            <Route path="/designer" element={<AIDesigner />} />
            <Route path="/blueprint" element={<Blueprint2DPage />} />
            <Route path="/workshop" element={<Workshop3D />} />
            <Route path="/components" element={<ComponentLab />} />
            <Route path="/wiring" element={<WiringStudio />} />
            <Route path="/codegen" element={<CodeGenerator />} />
            <Route path="/validation" element={<Validation />} />
            <Route path="/report" element={<PDFReport />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
