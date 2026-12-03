/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ErpModule } from '../types/erp';
import { INITIAL_BRANCHES, INITIAL_VEHICLES, INITIAL_TRIPS, INITIAL_BOOKINGS, INITIAL_WAYBILLS, INITIAL_MAINTENANCE, INITIAL_TRANSACTIONS } from '../data/mockErpData';
import { Building2, Plus, CheckCircle, Search, FileText, Database, Shield, Server, ArrowLeft, RefreshCw } from 'lucide-react';

interface ModuleDetailWorkspaceProps {
  module: ErpModule;
  onBack: () => void;
}

export const ModuleDetailWorkspace: React.FC<ModuleDetailWorkspaceProps> = ({ module, onBack }) => {
  const [successMessage, setSuccessMessage] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Render specific mock dataset based on module ID
  const renderModuleSpecificContent = () => {
    switch (module.id) {
      case 'M02': // Branch & Terminal Management
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Registered Branches & Terminals ({INITIAL_BRANCHES.length})</h3>
              <button onClick={() => setShowAddModal(true)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center space-x-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Add Branch / Terminal</span>
              </button>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="p-3">Code</th>
                    <th className="p-3">Terminal Name</th>
                    <th className="p-3">City</th>
                    <th className="p-3">Manager</th>
                    <th className="p-3">Counters</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {INITIAL_BRANCHES.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">{b.code}</td>
                      <td className="p-3 font-semibold text-slate-900">{b.name}</td>
                      <td className="p-3 text-slate-600">{b.city}</td>
                      <td className="p-3 text-slate-600">{b.managerName}</td>
                      <td className="p-3 font-mono">{b.activeCounters} counters</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'M05': // Fleet & Vehicle Management
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Fleet Inventory & Vehicles ({INITIAL_VEHICLES.length})</h3>
              <button onClick={() => setShowAddModal(true)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center space-x-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Register Vehicle</span>
              </button>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="p-3">Fleet #</th>
                    <th className="p-3">Registration</th>
                    <th className="p-3">Model</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Capacity</th>
                    <th className="p-3">Mileage</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {INITIAL_VEHICLES.map(v => (
                    <tr key={v.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">{v.fleetNumber}</td>
                      <td className="p-3 font-mono">{v.registrationNumber}</td>
                      <td className="p-3 font-semibold text-slate-900">{v.model}</td>
                      <td className="p-3 text-slate-600">{v.type}</td>
                      <td className="p-3 font-mono">{v.capacity} seats</td>
                      <td className="p-3 font-mono">{v.mileage.toLocaleString()} km</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-semibold border ${
                          v.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          v.status === 'IN_TRANSIT' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'M16': // Parcel & Cargo Acceptance
      case 'M17': // Waybill Tracking
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Cargo Waybills & Express Parcels ({INITIAL_WAYBILLS.length})</h3>
              <button onClick={() => setShowAddModal(true)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center space-x-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Create Waybill</span>
              </button>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="p-3">Waybill #</th>
                    <th className="p-3">Sender</th>
                    <th className="p-3">Recipient</th>
                    <th className="p-3">Route Corridor</th>
                    <th className="p-3">Weight</th>
                    <th className="p-3">Fee (XAF)</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {INITIAL_WAYBILLS.map(w => (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">{w.waybillNumber}</td>
                      <td className="p-3 text-slate-900">{w.senderName}</td>
                      <td className="p-3 text-slate-900">{w.recipientName}</td>
                      <td className="p-3 text-slate-600">{w.originBranch} → {w.destinationBranch}</td>
                      <td className="p-3 font-mono">{w.weightKg} kg</td>
                      <td className="p-3 font-mono font-semibold">{w.shippingFeeCFA.toLocaleString()} XAF</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                          {w.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'M32': // General Ledger & Accounts
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">General Ledger Transactions ({INITIAL_TRANSACTIONS.length})</h3>
              <button onClick={() => setShowAddModal(true)} className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center space-x-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Post Journal Entry</span>
              </button>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="p-3">Reference</th>
                    <th className="p-3">Account Code</th>
                    <th className="p-3">Account Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Amount (XAF)</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {INITIAL_TRANSACTIONS.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold">{tx.referenceNumber}</td>
                      <td className="p-3 font-mono">{tx.accountCode}</td>
                      <td className="p-3 font-semibold text-slate-900">{tx.accountName}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-semibold ${tx.type === 'REVENUE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold">{tx.amountCFA.toLocaleString()} XAF</td>
                      <td className="p-3 text-slate-600">{tx.date}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-sm">
                {module.code}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{module.name}</h3>
                <p className="text-xs text-slate-500">Bounded Context: <span className="font-semibold uppercase">{module.context.replace('_', ' ')}</span></p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Module Specification & Key Features</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {module.keyFeatures.map((feat, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <div className="text-xs font-bold text-slate-900">Java / Spring Boot Domain Service & REST Controller</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">com.transporterp.modules.{module.code.toLowerCase()}</div>
              </div>
              <button
                onClick={() => setSuccessMessage('Module database sync verified successfully.')}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                Test API Endpoint
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top bar with back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Master Dashboard</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-900 text-white font-bold">
            {module.code}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            {module.status}
          </span>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold">DISMISS</button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">{module.name}</h1>
        <p className="text-sm text-slate-600">{module.description}</p>
      </div>

      {/* Module Content */}
      {renderModuleSpecificContent()}

      {/* Add Record Modal / Drawer simulation */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Add New Record — {module.name}</h3>
            <p className="text-xs text-slate-500">Enter details to persist to PostgreSQL database via Spring Boot REST controller.</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Record Identifier / Name</label>
                <input type="text" placeholder="Enter name or code..." className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Branch / Terminal</label>
                <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg">
                  <option>Yaoundé Central Terminal</option>
                  <option>Douala Akwa Agency</option>
                  <option>Bafoussam Main Depot</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900">Cancel</button>
              <button onClick={() => { setShowAddModal(false); setSuccessMessage('Record successfully created and saved to database.'); }} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800">Save Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
