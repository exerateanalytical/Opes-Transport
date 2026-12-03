/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../types/erp';
import { INITIAL_TRIPS, INITIAL_VEHICLES, INITIAL_BRANCHES } from '../data/mockErpData';
import { CheckSquare, ClipboardList, Store, Package, CheckCircle, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';

interface WorkflowsWorkspaceProps {
  currentUser: UserProfile;
}

export const WorkflowsWorkspace: React.FC<WorkflowsWorkspaceProps> = ({ currentUser }) => {
  const [activeWorkflow, setActiveWorkflow] = useState<'DISPATCH' | 'POS' | 'CARGO'>('DISPATCH');

  // Dispatch workflow state
  const [dispatchStep, setDispatchStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedVehicle, setSelectedVehicle] = useState(INITIAL_VEHICLES[0]);
  const [selectedTrip, setSelectedTrip] = useState(INITIAL_TRIPS[0]);
  const [inspectionPassed, setInspectionPassed] = useState({ brakes: true, lights: true, tires: true, documents: true });
  const [driverSobrietyCheck, setDriverSobrietyCheck] = useState(true);
  const [manifestSigned, setManifestSigned] = useState(false);

  // POS workflow state
  const [posStep, setPosStep] = useState<1 | 2 | 3>(1);
  const [posPassenger, setPosPassenger] = useState({ name: '', phone: '', seat: '01A' });
  const [posCompleted, setPosCompleted] = useState(false);

  // Cargo workflow state
  const [cargoStep, setCargoStep] = useState<1 | 2 | 3>(1);
  const [cargoDetails, setCargoDetails] = useState({ sender: '', recipient: '', weight: 10, value: 50000 });
  const [cargoCompleted, setCargoCompleted] = useState(false);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header & Workflow Selector */}
      <div className="bg-white border border-[#D6DFE7] rounded-[8px] p-6 space-y-4">
        <div>
          <div className="text-xs font-bold text-[#465A69] uppercase tracking-wider">Enterprise Operational Workflows</div>
          <h1 className="text-2xl font-bold text-[#172B3A] mt-1">Controlled End-to-End Business Processes</h1>
          <p className="text-sm text-[#465A69]">Strict, rule-enforced multi-step workflows for dispatch, ticketing, and cargo logistics.</p>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#D6DFE7]">
          <button
            onClick={() => setActiveWorkflow('DISPATCH')}
            className={`px-4 py-2.5 rounded-[8px] text-xs font-semibold flex items-center space-x-2 border ${
              activeWorkflow === 'DISPATCH'
                ? 'bg-[#17446B] text-white border-[#17446B]'
                : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>M22/M39: Vehicle Dispatch & Safety Sign-Off</span>
          </button>
          <button
            onClick={() => setActiveWorkflow('POS')}
            className={`px-4 py-2.5 rounded-[8px] text-xs font-semibold flex items-center space-x-2 border ${
              activeWorkflow === 'POS'
                ? 'bg-[#17446B] text-white border-[#17446B]'
                : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>M07: Counter POS & Drawer Workflow</span>
          </button>
          <button
            onClick={() => setActiveWorkflow('CARGO')}
            className={`px-4 py-2.5 rounded-[8px] text-xs font-semibold flex items-center space-x-2 border ${
              activeWorkflow === 'CARGO'
                ? 'bg-[#17446B] text-white border-[#17446B]'
                : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>M16/M17: Cargo Acceptance & Waybill Workflow</span>
          </button>
        </div>
      </div>

      {/* DISPATCH WORKFLOW */}
      {activeWorkflow === 'DISPATCH' && (
        <div className="bg-white border border-[#D6DFE7] rounded-[8px] p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-[#D6DFE7] pb-4">
            <div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#EDF2F6] text-[#172B3A] font-semibold">Step {dispatchStep} of 4</span>
              <h2 className="text-lg font-bold text-[#172B3A] mt-1">
                {dispatchStep === 1 && 'Step 1: Mandatory Pre-Trip Vehicle Inspection (M39)'}
                {dispatchStep === 2 && 'Step 2: Crew & Driver Sobriety Clearance (M44)'}
                {dispatchStep === 3 && 'Step 3: Passenger Manifest Weighbridge Verification (M22)'}
                {dispatchStep === 4 && 'Step 4: Final Dispatch Authorization & Gate Release'}
              </h2>
            </div>
            <div className="flex space-x-1">
              {[1, 2, 3, 4].map(s => (
                <div key={s} className={`w-8 h-2 rounded ${dispatchStep >= s ? 'bg-[#17446B]' : 'bg-[#EDF2F6]'}`}></div>
              ))}
            </div>
          </div>

          {dispatchStep === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-[#465A69]">Verify physical roadworthiness items before vehicle is released for service.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center space-x-3 p-3 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA]">
                  <input type="checkbox" checked={inspectionPassed.brakes} onChange={(e) => setInspectionPassed({...inspectionPassed, brakes: e.target.checked})} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Pneumatic Brakes & Air Pressure Check</span>
                </label>
                <label className="flex items-center space-x-3 p-3 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA]">
                  <input type="checkbox" checked={inspectionPassed.lights} onChange={(e) => setInspectionPassed({...inspectionPassed, lights: e.target.checked})} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Headlamps, Indicators & Hazard Lights</span>
                </label>
                <label className="flex items-center space-x-3 p-3 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA]">
                  <input type="checkbox" checked={inspectionPassed.tires} onChange={(e) => setInspectionPassed({...inspectionPassed, tires: e.target.checked})} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Tread Depth & Spare Wheel Security</span>
                </label>
                <label className="flex items-center space-x-3 p-3 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA]">
                  <input type="checkbox" checked={inspectionPassed.documents} onChange={(e) => setInspectionPassed({...inspectionPassed, documents: e.target.checked})} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Insurance, Tax Sticker & Transport Permit</span>
                </label>
              </div>
              <div className="flex justify-end pt-4">
                <button onClick={() => setDispatchStep(2)} className="erp-button-primary px-6 py-2.5 text-xs">
                  Proceed to Driver Sobriety Check →
                </button>
              </div>
            </div>
          )}

          {dispatchStep === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-[#465A69]">Mandatory breathalyzer & driver fitness verification prior to departure.</p>
              <div className="p-4 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA] space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#465A69]">Assigned Driver:</span>
                  <span className="font-semibold text-[#172B3A]">{selectedTrip.driverName}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#465A69]">Vehicle Fleet ID:</span>
                  <span className="font-mono font-semibold text-[#172B3A]">{selectedTrip.vehicleId}</span>
                </div>
                <label className="flex items-center space-x-3 pt-2 border-t border-[#D6DFE7]">
                  <input type="checkbox" checked={driverSobrietyCheck} onChange={(e) => setDriverSobrietyCheck(e.target.checked)} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Digital Breathalyzer Test Passed (0.00 mg/L Blood Alcohol)</span>
                </label>
              </div>
              <div className="flex justify-between pt-4">
                <button onClick={() => setDispatchStep(1)} className="px-4 py-2 text-xs font-semibold border border-[#D6DFE7] rounded-[8px]">← Back</button>
                <button onClick={() => setDispatchStep(3)} className="erp-button-primary px-6 py-2.5 text-xs">Proceed to Manifest →</button>
              </div>
            </div>
          )}

          {dispatchStep === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-[#465A69]">Review official passenger manifest and baggage weight verification.</p>
              <div className="p-4 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#465A69]">Route Corridor:</span>
                  <span className="font-bold text-[#172B3A]">{selectedTrip.origin} → {selectedTrip.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#465A69]">Total Manifested Passengers:</span>
                  <span className="font-mono font-bold text-[#172B3A]">{selectedTrip.bookedSeats} / {selectedTrip.totalSeats}</span>
                </div>
                <label className="flex items-center space-x-3 pt-3 border-t border-[#D6DFE7]">
                  <input type="checkbox" checked={manifestSigned} onChange={(e) => setManifestSigned(e.target.checked)} className="w-4 h-4" />
                  <span className="text-xs font-semibold text-[#172B3A]">Station Manager Manifest Sign-Off & Lock</span>
                </label>
              </div>
              <div className="flex justify-between pt-4">
                <button onClick={() => setDispatchStep(2)} className="px-4 py-2 text-xs font-semibold border border-[#D6DFE7] rounded-[8px]">← Back</button>
                <button onClick={() => setDispatchStep(4)} disabled={!manifestSigned} className="erp-button-primary px-6 py-2.5 text-xs disabled:opacity-50">Finalize Dispatch →</button>
              </div>
            </div>
          )}

          {dispatchStep === 4 && (
            <div className="space-y-6 text-center py-6">
              <div className="w-12 h-12 rounded-full bg-[#E9F5EF] text-[#176448] flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#172B3A]">Dispatch Authorized & Gate Released</h3>
                <p className="text-xs text-[#465A69]">Trip {selectedTrip.routeCode} is officially cleared for departure from {currentUser.branchName}.</p>
              </div>
              <button onClick={() => setDispatchStep(1)} className="erp-button-primary px-6 py-2.5 text-xs">Start New Dispatch Workflow</button>
            </div>
          )}
        </div>
      )}

      {/* COUNTER POS WORKFLOW */}
      {activeWorkflow === 'POS' && (
        <div className="bg-white border border-[#D6DFE7] rounded-[8px] p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-[#D6DFE7] pb-4">
            <div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#EDF2F6] text-[#172B3A] font-semibold">Step {posStep} of 3</span>
              <h2 className="text-lg font-bold text-[#172B3A] mt-1">
                {posStep === 1 && 'Step 1: Cash Drawer Shift Opening & Float Balance'}
                {posStep === 2 && 'Step 2: Passenger Details & Seat Selection (M07)'}
                {posStep === 3 && 'Step 3: Payment Collection & Thermal Receipt Print'}
              </h2>
            </div>
          </div>

          {posStep === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-[#465A69]">Open cash drawer shift for Counter #{currentUser.branchId}-01 with initial float of 50,000 XAF.</p>
              <div className="p-4 bg-[#F6F8FA] border border-[#D6DFE7] rounded-[8px] space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-[#465A69]">Cashier:</span><span className="font-semibold">{currentUser.name}</span></div>
                <div className="flex justify-between"><span className="text-[#465A69]">Opening Float:</span><span className="font-mono font-bold">50,000 XAF</span></div>
              </div>
              <div className="flex justify-end"><button onClick={() => setPosStep(2)} className="erp-button-primary px-6 py-2.5 text-xs">Open Shift & Continue →</button></div>
            </div>
          )}

          {posStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Passenger Name</label>
                  <input type="text" placeholder="e.g. Paul Biya" value={posPassenger.name} onChange={(e) => setPosPassenger({...posPassenger, name: e.target.value})} className="erp-input w-full" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input type="text" placeholder="+237 699 00 00 00" value={posPassenger.phone} onChange={(e) => setPosPassenger({...posPassenger, phone: e.target.value})} className="erp-input w-full" />
                </div>
              </div>
              <div className="flex justify-between pt-4">
                <button onClick={() => setPosStep(1)} className="px-4 py-2 text-xs font-semibold border border-[#D6DFE7] rounded-[8px]">← Back</button>
                <button onClick={() => setPosStep(3)} className="erp-button-primary px-6 py-2.5 text-xs">Proceed to Payment →</button>
              </div>
            </div>
          )}

          {posStep === 3 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 rounded-full bg-[#E9F5EF] text-[#176448] flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#172B3A]">Ticket Issued Successfully (PNR: POS-8812-CM)</h3>
              <p className="text-xs text-[#465A69]">Thermal receipt printed and cash drawer updated.</p>
              <button onClick={() => setPosStep(1)} className="erp-button-primary px-6 py-2.5 text-xs">New Counter Transaction</button>
            </div>
          )}
        </div>
      )}

      {/* CARGO WORKFLOW */}
      {activeWorkflow === 'CARGO' && (
        <div className="bg-white border border-[#D6DFE7] rounded-[8px] p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-[#D6DFE7] pb-4">
            <div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#EDF2F6] text-[#172B3A] font-semibold">Step {cargoStep} of 3</span>
              <h2 className="text-lg font-bold text-[#172B3A] mt-1">
                {cargoStep === 1 && 'Step 1: Parcel Intake & Weight Check (M16)'}
                {cargoStep === 2 && 'Step 2: Security Screening & Declared Value'}
                {cargoStep === 3 && 'Step 3: Waybill Generation & Hub Staging (M17)'}
              </h2>
            </div>
          </div>

          {cargoStep === 1 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Sender Name</label>
                  <input type="text" placeholder="Sender Name" value={cargoDetails.sender} onChange={(e) => setCargoDetails({...cargoDetails, sender: e.target.value})} className="erp-input w-full" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Recipient Name</label>
                  <input type="text" placeholder="Recipient Name" value={cargoDetails.recipient} onChange={(e) => setCargoDetails({...cargoDetails, recipient: e.target.value})} className="erp-input w-full" />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <button onClick={() => setCargoStep(2)} className="erp-button-primary px-6 py-2.5 text-xs">Proceed to Screening →</button>
              </div>
            </div>
          )}

          {cargoStep === 2 && (
            <div className="space-y-4 text-xs">
              <p className="text-[#465A69]">Confirm security screening and baggage contents inspection.</p>
              <label className="flex items-center space-x-3 p-3 rounded-[8px] border border-[#D6DFE7] bg-[#F6F8FA]">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span className="font-semibold text-[#172B3A]">X-Ray Security Screening Passed (No Contraband)</span>
              </label>
              <div className="flex justify-between pt-4">
                <button onClick={() => setCargoStep(1)} className="px-4 py-2 font-semibold border border-[#D6DFE7] rounded-[8px]">← Back</button>
                <button onClick={() => setCargoStep(3)} className="erp-button-primary px-6 py-2.5 text-xs">Generate Waybill →</button>
              </div>
            </div>
          )}

          {cargoStep === 3 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 rounded-full bg-[#E9F5EF] text-[#176448] flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#172B3A]">Waybill Issued: WAY-9912-CM</h3>
              <p className="text-xs text-[#465A69]">Parcel successfully logged and staged in warehouse rack R-04.</p>
              <button onClick={() => setCargoStep(1)} className="erp-button-primary px-6 py-2.5 text-xs">Accept New Parcel</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
