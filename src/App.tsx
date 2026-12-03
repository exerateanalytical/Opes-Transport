/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, ErpModule } from './types/erp';
import { DEMO_USERS, ERP_MODULES } from './data/mockErpData';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { ModuleDetailWorkspace } from './components/ModuleDetailWorkspace';
import { CounterPosWorkspace } from './components/CounterPosWorkspace';
import { PublicBookingPortal } from './components/PublicBookingPortal';
import { WorkflowsWorkspace } from './components/WorkflowsWorkspace';
import { BackendDocsModal } from './components/BackendDocsModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS[0]);
  const [activeView, setActiveView] = useState<'ERP' | 'WORKFLOWS' | 'POS' | 'PUBLIC' | 'BACKEND_SPEC'>('ERP');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const selectedModule = ERP_MODULES.find(m => m.id === selectedModuleId) || null;

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex flex-col font-sans text-[#172B3A] antialiased">
      {/* Top Navbar Shell */}
      <Navbar
        currentUser={currentUser}
        onSelectUser={setCurrentUser}
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view !== 'ERP') {
            setSelectedModuleId(null);
          }
        }}
      />

      {/* View Switcher Shell */}
      {activeView === 'WORKFLOWS' && (
        <main className="flex-1">
          <WorkflowsWorkspace currentUser={currentUser} />
        </main>
      )}

      {activeView === 'POS' && (
        <main className="flex-1">
          <CounterPosWorkspace currentUser={currentUser} />
        </main>
      )}

      {activeView === 'PUBLIC' && (
        <main className="flex-1">
          <PublicBookingPortal />
        </main>
      )}

      {activeView === 'BACKEND_SPEC' && (
        <main className="flex-1">
          <BackendDocsModal />
        </main>
      )}

      {activeView === 'ERP' && (
        <div className="flex-1 flex">
          {/* Sidebar Navigation Shell */}
          <Sidebar
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />

          {/* Main ERP Workspace */}
          <main className="flex-1 overflow-y-auto">
            {selectedModule ? (
              <ModuleDetailWorkspace
                module={selectedModule}
                onBack={() => setSelectedModuleId(null)}
              />
            ) : (
              <ExecutiveDashboard
                onSelectModule={(id) => setSelectedModuleId(id)}
              />
            )}
          </main>
        </div>
      )}
    </div>
  );
}
