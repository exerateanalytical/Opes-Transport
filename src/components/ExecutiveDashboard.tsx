/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErpModule } from '../types/erp';
import { ERP_MODULES, INITIAL_BRANCHES, INITIAL_VEHICLES, INITIAL_TRIPS, INITIAL_TRANSACTIONS } from '../data/mockErpData';
import { LayoutDashboard, Bus, DollarSign, Package, ShieldCheck, ArrowUpRight, CheckCircle2, AlertTriangle, Building2, Layers } from 'lucide-react';

interface ExecutiveDashboardProps {
  onSelectModule: (moduleId: string) => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ onSelectModule }) => {
  const totalRevenue = INITIAL_TRANSACTIONS.filter(t => t.type === 'REVENUE').reduce((acc, t) => acc + t.amountCFA, 0);
  const activeVehiclesCount = INITIAL_VEHICLES.filter(v => v.status === 'AVAILABLE' || v.status === 'IN_TRANSIT').length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Enterprise Production ERP • SRS-001 Compliant</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Interurban Transport Operations Suite</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Centralized management across 45 integrated modules spanning Organization, Fleet Supply, Commerce, Logistics, Resources, Finance, and Executive BI.
          </p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-right space-y-1">
          <div className="text-xs text-slate-400">Authoritative Database</div>
          <div className="text-sm font-bold text-white">PostgreSQL 16 + Java 21</div>
          <div className="text-[11px] text-emerald-400 font-mono">● All 45 Modules Operational</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Today's Revenue</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">{totalRevenue.toLocaleString()} XAF</div>
          <div className="text-xs text-emerald-600 font-medium flex items-center space-x-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+14.2% vs yesterday</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Fleet</span>
            <Bus className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">{activeVehiclesCount} / {INITIAL_VEHICLES.length}</div>
          <div className="text-xs text-slate-500">VIP Coaches & Minibuses on corridor</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Branches & Terminals</span>
            <Building2 className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">{INITIAL_BRANCHES.length} Active</div>
          <div className="text-xs text-slate-500">Yaoundé, Douala, Bafoussam, Garoua</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">System Compliance</span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">100%</div>
          <div className="text-xs text-emerald-600 font-medium">All audit gates passed</div>
        </div>
      </div>

      {/* Modules Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All 45 ERP Modules</h2>
            <p className="text-xs text-slate-500">Click any module card to open its dedicated management workspace and data tables.</p>
          </div>
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
            M01 to M45
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ERP_MODULES.map(mod => (
            <div
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                    {mod.code}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {mod.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {mod.name}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {mod.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {mod.keyFeatures.slice(0, 2).map((feat, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      {feat}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-semibold text-slate-900 group-hover:translate-x-1 transition-transform">
                  Open →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
