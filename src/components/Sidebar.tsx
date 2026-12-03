/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErpModule, BoundedContext } from '../types/erp';
import { ERP_MODULES } from '../data/mockErpData';
import { 
  Building2, MapPin, ShieldCheck, Users, Settings, 
  GitBranch, Calculator, Bus, CalendarRange, DoorOpen, 
  ClipboardList, Navigation, Radio, AlertTriangle, CheckSquare, 
  TrendingUp, Store, Globe, Briefcase, CreditCard, Award, 
  Headphones, RefreshCw, Network, LineChart, ShoppingBag, 
  Package, Truck, FileText, Warehouse, Bike, Fuel, 
  Wrench, Cpu, DollarSign, LayoutGrid, ShoppingCart, 
  UserCheck, Shirt, Building, BookOpen, Landmark, Receipt, 
  BarChart3, FileCheck, Search, ChevronRight, LayoutDashboard
} from 'lucide-react';

interface SidebarProps {
  selectedModuleId: string | null;
  onSelectModule: (moduleId: string | null) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  Building2, MapPin, ShieldCheck, Users, Settings,
  GitBranch, Calculator, Bus, CalendarRange, DoorOpen,
  ClipboardList, Navigation, Radio, AlertTriangle, CheckSquare,
  TrendingUp, Store, Globe, Briefcase, CreditCard, Award,
  Headphones, RefreshCw, Network, LineChart, ShoppingBag,
  Package, Truck, FileText, Warehouse, Bike, Fuel,
  Wrench, Cpu, DollarSign, LayoutGrid, ShoppingCart,
  UserCheck, Shirt, Building, BookOpen, Landmark, Receipt,
  BarChart3, FileCheck
};

const contextTitles: Record<BoundedContext, { name: string; description: string }> = {
  organization_identity: { name: 'Organization & Identity', description: 'Branches, staff, RBAC & core settings' },
  transport_supply: { name: 'Transport Supply', description: 'Routes, fleet, crew, dispatch & safety' },
  commerce: { name: 'Commerce & Sales', description: 'POS, web booking, loyalty & dynamic pricing' },
  logistics: { name: 'Logistics & Cargo', description: 'Parcels, waybills, warehousing & courier' },
  resources: { name: 'Resources & Assets', description: 'Fuel, workshop, spare parts & payroll' },
  finance: { name: 'Finance & Compliance', description: 'General ledger, cash drops & tax returns' },
  governance_reporting: { name: 'Governance & Analytics', description: 'Executive BI, KPIs & safety audits' },
};

export const Sidebar: React.FC<SidebarProps> = ({
  selectedModuleId,
  onSelectModule,
  searchTerm,
  onSearchChange
}) => {
  const [collapsedContexts, setCollapsedContexts] = React.useState<Record<string, boolean>>({});

  const toggleContext = (ctx: string) => {
    setCollapsedContexts(prev => ({ ...prev, [ctx]: !prev[ctx] }));
  };

  const filteredModules = ERP_MODULES.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const contexts: BoundedContext[] = [
    'organization_identity',
    'transport_supply',
    'commerce',
    'logistics',
    'resources',
    'finance',
    'governance_reporting'
  ];

  return (
    <aside className="w-80 bg-slate-50 border-r border-slate-200 flex flex-col h-[calc(100vh-4rem)] sticky top-16">
      {/* Search box */}
      <div className="p-3 border-b border-slate-200 bg-white">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search 45 modules (e.g. M07, POS)..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
          />
        </div>
      </div>

      {/* Overview Dashboard button */}
      <div className="p-2 border-b border-slate-200 bg-slate-100">
        <button
          onClick={() => onSelectModule(null)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            selectedModuleId === null
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <LayoutDashboard className="w-4 h-4" />
            <span className="font-semibold">Executive Master Dashboard</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Overview</span>
        </button>
      </div>

      {/* Module Navigation Tree grouped by Context */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {contexts.map(ctxKey => {
          const modulesInCtx = filteredModules.filter(m => m.context === ctxKey);
          if (modulesInCtx.length === 0) return null;

          const isCollapsed = collapsedContexts[ctxKey];
          const info = contextTitles[ctxKey];

          return (
            <div key={ctxKey} className="space-y-1">
              <button
                onClick={() => toggleContext(ctxKey)}
                className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-slate-600 uppercase tracking-wider hover:text-slate-900"
              >
                <span>{info.name} ({modulesInCtx.length})</span>
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isCollapsed ? '' : 'rotate-90'}`} />
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5 pl-1">
                  {modulesInCtx.map(mod => {
                    const IconComp = iconMap[mod.iconName] || Building2;
                    const isSelected = selectedModuleId === mod.id;

                    return (
                      <button
                        key={mod.id}
                        onClick={() => onSelectModule(mod.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-all ${
                          isSelected
                            ? 'bg-slate-900 text-white font-medium shadow-xs'
                            : 'text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-xs'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <IconComp className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                          <span className="truncate">
                            <span className={`font-mono text-[10px] mr-1.5 px-1 py-0.2 rounded ${isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-700'}`}>
                              {mod.code}
                            </span>
                            {mod.name}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer status */}
      <div className="p-3 border-t border-slate-200 bg-white text-[11px] text-slate-500 flex items-center justify-between">
        <span>45 Modules Active</span>
        <span className="font-mono text-emerald-600 font-semibold">● Live Sync</span>
      </div>
    </aside>
  );
};
