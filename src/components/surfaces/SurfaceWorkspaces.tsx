import React, { useState } from 'react';
import { SPEC_DATA } from '../../data/generatedSpec';
import { SYNTHETIC_TRIPS, SYNTHETIC_PARCELS, SYNTHETIC_BRANCHES, SYNTHETIC_EMPLOYEES } from '../../data/domainSeedData';
import { LocaleCode, formatXaf, formatDoualaDateTime, t } from '../../i18n/translations';
import { SeatMapAndList, ReceiptPreview, StatusLabel } from '../ui/SharedPrimitives';
import { createIdempotencyKey } from '../../api/erpClient';
import { Printer, Search, AlertTriangle, CheckCircle2, Smartphone } from 'lucide-react';

export type AppSurfaceId =
  | 'WEB-ERP'
  | 'AGENCY-POS'
  | 'PUBLIC-WEB'
  | 'CUSTOMER-PWA'
  | 'CREW-WORKSPACE'
  | 'LOGISTICS-WORKSPACE'
  | 'WORKSHOP-WORKSPACE'
  | 'EMPLOYEE-SELF-SERVICE';

export const AgencyPosSurface: React.FC<{
  branchId: string;
  roleCode: string;
  locale: LocaleCode;
  isOffline: boolean;
}> = ({ branchId, roleCode, locale, isOffline }) => {
  const [selectedTripId, setSelectedTripId] = useState(SYNTHETIC_TRIPS[0].id);
  const [selectedSeat, setSelectedSeat] = useState('05B');
  const [paxName, setPaxName] = useState('');
  const [paxPhone, setPaxPhone] = useState('');
  const [tenderMethod, setTenderMethod] = useState<'CASH' | 'MOMO_MTN' | 'ORANGE_MONEY'>('CASH');
  const [issuedPnr, setIssuedPnr] = useState<{ pnr: string; duplicate: boolean } | null>(null);
  const [posError, setPosError] = useState('');

  const trip = SYNTHETIC_TRIPS.find((tr) => tr.id === selectedTripId) || SYNTHETIC_TRIPS[0];

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setPosError('');
    if (!paxName.trim() || !paxPhone.trim()) {
      setPosError('Passenger name and phone number are required.');
      return;
    }
    if (tenderMethod === 'MOMO_MTN' || tenderMethod === 'ORANGE_MONEY') {
      // Fail-closed per SRS-001 & UX-SEC-002 when PSP credentials are unconfigured
      setPosError(`HTTP 503 SERVICE_UNAVAILABLE — ${t(locale, 'pspBlockedLabel')}`);
      return;
    }
    const idem = createIdempotencyKey('POS');
    setIssuedPnr((prev) => ({
      pnr: prev ? prev.pnr : `POS-${idem.slice(-5)}-CM`,
      duplicate: Boolean(prev),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Pinned PosShell Context Bar */}
      <div className="erp-panel p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#17446B]">AGENCY-POS</span>
          <span aria-hidden="true">·</span>
          <span>Branch: <strong className="tabular-nums">{branchId}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Role: <strong>{roleCode}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Shift: <strong className="tabular-nums">SHIFT-2026-1203-01 (OPEN)</strong></span>
        </div>
        <StatusLabel tone={isOffline ? 'warning' : 'success'} label={isOffline ? 'Signed Edge Lease Only' : 'Printer Ready · 80mm'} />
      </div>

      {posError && (
        <div role="alert" className="erp-panel p-3.5 bg-[#FCECEC] border-[#E8B8B8] text-[#A12222] text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{posError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="erp-panel p-4 space-y-3">
            <h2 className="text-sm font-bold text-[#172B3A]">1. Select Departure & Seat Map</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SYNTHETIC_TRIPS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSelectedTripId(tr.id);
                    setIssuedPnr(null);
                  }}
                  className={`p-3 text-left border rounded-[6px] text-xs space-y-1 ${
                    tr.id === trip.id ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white text-[#172B3A] border-[#D6DFE7]'
                  }`}
                >
                  <div className="font-bold tabular-nums">{tr.tripCode}</div>
                  <div>{tr.originCity} → {tr.destCity}</div>
                  <div className="tabular-nums font-semibold">{formatXaf(tr.fareXaf, locale)}</div>
                </button>
              ))}
            </div>
            <SeatMapAndList
              totalSeats={trip.totalSeats}
              occupiedSeats={trip.occupiedSeats}
              heldSeats={trip.heldSeats}
              blockedSeats={trip.blockedSeats}
              selectedSeat={selectedSeat}
              onSelectSeat={(s) => {
                setSelectedSeat(s);
                setIssuedPnr(null);
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleIssue} className="erp-panel p-4 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-[#172B3A]">2. Passenger & Tender (No Card PAN Entry)</h2>
            <div>
              <label htmlFor="pos-pax-name" className="block font-semibold mb-1">Passenger Full Name *</label>
              <input
                id="pos-pax-name"
                type="text"
                value={paxName}
                onChange={(e) => setPaxName(e.target.value)}
                className="erp-input w-full"
              />
            </div>
            <div>
              <label htmlFor="pos-pax-phone" className="block font-semibold mb-1">Mobile Phone *</label>
              <input
                id="pos-pax-phone"
                type="tel"
                value={paxPhone}
                onChange={(e) => setPaxPhone(e.target.value)}
                placeholder="+237 6..."
                className="erp-input w-full"
              />
            </div>
            <div className="space-y-1">
              <div className="font-semibold">Tender Method</div>
              <div className="grid grid-cols-3 gap-2">
                {(['CASH', 'MOMO_MTN', 'ORANGE_MONEY'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTenderMethod(m)}
                    className={`min-h-[44px] border rounded-[6px] font-semibold ${
                      tenderMethod === m ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white border-[#D6DFE7]'
                    }`}
                  >
                    {m.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-[#EDF2F6] flex items-center justify-between">
              <div>
                <div className="text-[#465A69]">Payable Total</div>
                <div className="text-lg font-bold tabular-nums">{formatXaf(trip.fareXaf, locale)}</div>
              </div>
              <button type="submit" className="erp-btn-primary inline-flex items-center gap-2">
                <Printer className="w-4 h-4" />
                <span>Collect & Print</span>
              </button>
            </div>
          </form>

          {issuedPnr && (
            <ReceiptPreview
              pnr={issuedPnr.pnr}
              passengerName={paxName}
              routeLabel={`${trip.originCity} -> ${trip.destCity}`}
              seat={selectedSeat}
              amountXaf={trip.fareXaf}
              branchName={branchId}
              isDuplicate={issuedPnr.duplicate}
              locale={locale}
              onPrint={() => window.print()}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const PublicWebAndCustomerSurface: React.FC<{
  mode: 'PUBLIC-WEB' | 'CUSTOMER-PWA';
  locale: LocaleCode;
}> = ({ mode, locale }) => {
  const pages = mode === 'PUBLIC-WEB' ? SPEC_DATA.publicPages : SPEC_DATA.accountPages;
  const [selectedRoute, setSelectedRoute] = useState<string>(pages[0]?.route || '/');
  const [trackRef, setTrackRef] = useState('WB-YAO-88412');

  const trackedParcel = SYNTHETIC_PARCELS.find((p) => p.waybill.toUpperCase() === trackRef.trim().toUpperCase());

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#17446B]">{mode} Surface ({pages.length} Routes)</div>
            <h1 className="text-xl font-bold text-[#172B3A]">
              {mode === 'PUBLIC-WEB' ? 'CamTransport Interurbain — Public Company Portal' : 'Customer Account & Pass Portal'}
            </h1>
          </div>
          <StatusLabel tone="info" label="Company-Only Catalog · Zero Marketplace" />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EDF2F6]">
          {pages.map((pg) => (
            <button
              key={pg.route}
              type="button"
              onClick={() => setSelectedRoute(pg.route)}
              className={`px-3 py-1.5 min-h-[38px] border rounded-[6px] text-xs font-semibold ${
                selectedRoute === pg.route ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white text-[#172B3A] border-[#D6DFE7]'
              }`}
            >
              {pg.title}
            </button>
          ))}
        </div>
      </div>

      {/* Live Company Departures & Redacted Guest Parcel Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="erp-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172B3A]">Published Company Departures ({selectedRoute})</h2>
          <div className="divide-y divide-[#EDF2F6]">
            {SYNTHETIC_TRIPS.map((tr) => (
              <div key={tr.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#172B3A]">{tr.originCity} → {tr.destCity}</div>
                  <div className="text-[#465A69] tabular-nums">
                    {formatDoualaDateTime(tr.departureIso, locale)} · {tr.totalSeats - tr.occupiedSeats.length} seats left
                  </div>
                </div>
                <span className="tabular-nums font-bold text-[#17446B]">{formatXaf(tr.fareXaf, locale)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="erp-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172B3A]">Redacted Public Parcel Tracking (UX-SEC-002 Privacy)</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              aria-label="Parcel waybill reference"
              className="erp-input flex-1 tabular-nums"
            />
            <span className="erp-btn-secondary inline-flex items-center gap-1.5">
              <Search className="w-4 h-4" />
              <span>Lookup</span>
            </span>
          </div>
          {trackedParcel ? (
            <div className="erp-panel-muted p-3 text-xs space-y-1">
              <div className="flex justify-between"><span>Waybill</span><strong className="tabular-nums">{trackedParcel.waybill}</strong></div>
              <div className="flex justify-between"><span>Status</span><StatusLabel tone="info" label={trackedParcel.status} /></div>
              <div className="flex justify-between"><span>Destination City</span><span>{trackedParcel.destCity}</span></div>
              <div className="flex justify-between"><span>Recipient Contact</span><span className="text-[#7A4600] font-semibold">REDACTED ON PUBLIC TRACKING</span></div>
            </div>
          ) : (
            <div className="text-xs text-[#465A69]">Enter WB-YAO-88412 or WB-DLA-90115 to inspect redacted tracking.</div>
          )}
        </div>
      </div>

      {/* Bottom mobile tabs preview for CUSTOMER-PWA */}
      {mode === 'CUSTOMER-PWA' && (
        <div className="erp-panel p-3 flex justify-around text-xs font-semibold md:hidden">
          <span>Home</span><span>Tickets</span><span>Parcels</span><span>Pass</span><span>Account</span>
        </div>
      )}
    </div>
  );
};

export const FieldRoleSurface: React.FC<{
  surface: 'CREW-WORKSPACE' | 'LOGISTICS-WORKSPACE' | 'WORKSHOP-WORKSPACE' | 'EMPLOYEE-SELF-SERVICE';
  locale: LocaleCode;
}> = ({ surface, locale }) => {
  const [scanInput, setScanInput] = useState('WB-YAO-88412');
  const [confirmMsg, setConfirmMsg] = useState('');

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#17446B]">{surface}</div>
          <h1 className="text-xl font-bold text-[#172B3A]">
            {surface === 'CREW-WORKSPACE' && 'Driver & Conductor Active Trip Workbench'}
            {surface === 'LOGISTICS-WORKSPACE' && 'Parcel Custody & Warehouse Scanner Workbench'}
            {surface === 'WORKSHOP-WORKSPACE' && 'Mechanic Job Cards & Inspection Queue'}
            {surface === 'EMPLOYEE-SELF-SERVICE' && 'Employee Self-Service (Own Records Only)'}
          </h1>
        </div>
        <StatusLabel tone="info" label="44px Touch-First · Scoped to Assigned Self/Duty" />
      </div>

      {confirmMsg && (
        <div className="erp-panel p-3.5 bg-[#E9F5EF] border-[#B7DFCC] text-[#176448] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{confirmMsg}</span>
        </div>
      )}

      {(surface === 'CREW-WORKSPACE' || surface === 'LOGISTICS-WORKSPACE') && (
        <div className="erp-panel p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#172B3A]">Touch Scanner & Custody Verification</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              className="erp-input flex-1 tabular-nums"
              aria-label="Scan barcode or QR token"
            />
            <button
              type="button"
              onClick={() => setConfirmMsg(`Verified custody scan for ${scanInput} at ${formatDoualaDateTime(new Date().toISOString(), locale)}`)}
              className="erp-btn-primary"
            >
              Confirm Scan
            </button>
          </div>
        </div>
      )}

      {surface === 'WORKSHOP-WORKSPACE' && (
        <div className="erp-panel p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#172B3A]">Assigned Work Order WO-2026-412 (Bus LT-914-AB)</h2>
          <p className="text-[#465A69]">
            Separation of Duties: Assigned mechanic may log labor/parts and submit for inspection, but cannot release vehicle back to service.
          </p>
          <button
            type="button"
            onClick={() => setConfirmMsg('Work order submitted to Workshop Manager / Safety Officer for independent release.')}
            className="erp-btn-primary"
          >
            Submit for Independent Safety Release
          </button>
        </div>
      )}

      {surface === 'EMPLOYEE-SELF-SERVICE' && (
        <div className="erp-panel p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#172B3A]">My Own Employee Profile & Payslip ({SYNTHETIC_EMPLOYEES[0].code})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 erp-panel-muted p-3">
            <div><span className="text-[#465A69]">Employee:</span> <strong>{SYNTHETIC_EMPLOYEES[0].fullName}</strong></div>
            <div><span className="text-[#465A69]">Net Base Pay:</span> <strong className="tabular-nums">{formatXaf(SYNTHETIC_EMPLOYEES[0].baseSalaryXaf, locale)}</strong></div>
            <div><span className="text-[#465A69]">Leave Balance:</span> <strong className="tabular-nums">14 Days</strong></div>
          </div>
        </div>
      )}

      <div className="erp-panel p-4 flex items-center justify-between text-xs text-[#465A69]">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#17446B]" />
          <span>Native Expo Companion App shares these exact OpenAPI endpoints & design tokens (`/mobile`).</span>
        </div>
        <span>{SYNTHETIC_BRANCHES.length} Branches Connected</span>
      </div>
    </div>
  );
};
