/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile, UserRole } from '../types/erp';
import { DEMO_USERS } from '../data/mockErpData';
import { Bus, Shield, Store, Globe, User, ChevronDown, FileCode, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  activeView: 'ERP' | 'WORKFLOWS' | 'POS' | 'PUBLIC' | 'BACKEND_SPEC';
  onSelectView: (view: 'ERP' | 'WORKFLOWS' | 'POS' | 'PUBLIC' | 'BACKEND_SPEC') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onSelectUser,
  activeView,
  onSelectView
}) => {
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const roleBadgeColors: Record<UserRole, string> = {
    ADMIN: 'bg-red-50 text-red-700 border-red-200',
    AGENCY_MANAGER: 'bg-blue-50 text-blue-700 border-blue-200',
    TICKET_AGENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    DISPATCHER: 'bg-amber-50 text-amber-700 border-amber-200',
    MAINTENANCE_MANAGER: 'bg-purple-50 text-purple-700 border-purple-200',
    FINANCE_OFFICER: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    DRIVER_CREW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    CUSTOMER: 'bg-slate-50 text-slate-700 border-slate-200',
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">Transport ERP</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  SRS-001 v1.0
                </span>
              </div>
              <p className="text-xs text-slate-500">Single-Company Interurban Operations Suite</p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="hidden md:flex items-center space-x-1 bg-[#EDF2F6] p-1 rounded-[8px] border border-[#D6DFE7]">
            <button
              onClick={() => onSelectView('ERP')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeView === 'ERP'
                  ? 'bg-white text-[#172B3A] shadow-none font-semibold'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>ERP & 45 Modules</span>
            </button>
            <button
              onClick={() => onSelectView('WORKFLOWS')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeView === 'WORKFLOWS'
                  ? 'bg-white text-[#172B3A] shadow-none font-semibold'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Operational Workflows</span>
            </button>
            <button
              onClick={() => onSelectView('POS')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeView === 'POS'
                  ? 'bg-white text-[#172B3A] shadow-none font-semibold'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Counter POS</span>
            </button>
            <button
              onClick={() => onSelectView('PUBLIC')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeView === 'PUBLIC'
                  ? 'bg-white text-[#172B3A] shadow-none font-semibold'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Public Booking</span>
            </button>
            <button
              onClick={() => onSelectView('BACKEND_SPEC')}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium transition-all flex items-center space-x-1.5 ${
                activeView === 'BACKEND_SPEC'
                  ? 'bg-white text-[#172B3A] shadow-none font-semibold'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Java Backend</span>
            </button>
          </div>

          {/* User profile & Branch selector */}
          <div className="flex items-center space-x-4">
            <div className="hidden lg:block text-right">
              <div className="text-xs font-medium text-slate-900">{currentUser.branchName}</div>
              <div className="text-[10px] text-slate-500 font-mono">Branch ID: {currentUser.branchId}</div>
            </div>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-2 p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                  {currentUser.avatarUrl ? (
                    <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-slate-600" />
                  )}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-medium text-slate-900">{currentUser.name}</div>
                  <span className={`inline-block text-[10px] px-1.5 py-0.2 rounded border font-semibold ${roleBadgeColors[currentUser.role]}`}>
                    {currentUser.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">Switch Demo User Profile & Role</p>
                    <p className="text-[11px] text-slate-500">Test RBAC permissions across departments</p>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {DEMO_USERS.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => {
                          onSelectUser(user);
                          setUserMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between transition-colors ${
                          currentUser.id === user.id ? 'bg-slate-50 border-l-2 border-slate-900' : ''
                        }`}
                      >
                        <div>
                          <div className="text-xs font-medium text-slate-900">{user.name}</div>
                          <div className="text-[10px] text-slate-500">{user.branchName}</div>
                          <span className={`inline-block mt-0.5 text-[9px] px-1.5 py-0.2 rounded border font-semibold ${roleBadgeColors[user.role]}`}>
                            {user.role}
                          </span>
                        </div>
                        {currentUser.id === user.id && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
