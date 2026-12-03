import React, { useState, useMemo } from 'react';
import { SPEC_DATA } from '../../data/generatedSpec';
import {
  SYNTHETIC_BRANCHES,
  SYNTHETIC_TRIPS,
  SYNTHETIC_PARCELS,
  SYNTHETIC_EMPLOYEES,
  SYNTHETIC_SYSCOHADA_ACCOUNTS,
  SYNTHETIC_VEHICLES,
  SYNTHETIC_WORK_ORDERS,
  SYNTHETIC_CORRIDORS,
  SYNTHETIC_SUPPORT_CASES,
  AuditChainEntry,
} from '../../data/domainSeedData';
import {
  canRoleReadPage,
  evaluateActionPolicy,
  canSeeRestrictedSalary,
  maskPhoneForRole,
} from '../../auth/rbacEngine';
import { LocaleCode, formatXaf, formatDoualaDateTime, t } from '../../i18n/translations';
import { exportSafeCsv, createIdempotencyKey } from '../../api/erpClient';
import {
  StatusLabel,
  FeedbackBanner,
  MetricCard,
  ConfirmActionDialog,
  SeatMapAndList,
  ReceiptPreview,
  CsvExportButton,
} from '../ui/SharedPrimitives';
import { ArrowLeft, ShieldAlert, LockKeyhole, ChevronDown } from 'lucide-react';

interface ModulePageRendererProps {
  moduleId: string;
  initialPageId?: string;
  roleCode: string;
  branchId: string;
  locale: LocaleCode;
  isOffline: boolean;
  auditChain: AuditChainEntry[];
  onBack: () => void;
  onRecordAudit: (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => void;
}

export const ModulePageRenderer: React.FC<ModulePageRendererProps> = ({
  moduleId,
  initialPageId,
  roleCode,
  branchId,
  locale,
  isOffline,
  auditChain,
  onBack,
  onRecordAudit,
}) => {
  const mod = SPEC_DATA.modules.find((m) => m.id === moduleId) || SPEC_DATA.modules[0];
  const modulePages = useMemo(
    () => SPEC_DATA.pages.filter((p) => p.moduleId === mod.id),
    [mod.id]
  );

  const [selectedPageId, setSelectedPageId] = useState<string>(
    initialPageId && modulePages.some((p) => p.pageId === initialPageId)
      ? initialPageId
      : modulePages[0]?.pageId || ''
  );

  React.useEffect(() => {
    if (initialPageId && modulePages.some((p) => p.pageId === initialPageId)) {
      setSelectedPageId(initialPageId);
    } else if (!modulePages.some((p) => p.pageId === selectedPageId)) {
      setSelectedPageId(modulePages[0]?.pageId || '');
    }
  }, [mod.id, initialPageId, modulePages, selectedPageId]);

  const activePage = modulePages.find((p) => p.pageId === selectedPageId) || modulePages[0];
  const hasPageRead = activePage
    ? canRoleReadPage(roleCode, activePage.pageId, activePage.readPermission)
    : false;

  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [actionFeedback, setActionFeedback] = useState<{
    tone: 'success' | 'danger' | 'warning';
    text: string;
    idempotencyKey?: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    label: string;
    permission: string;
    riskTier: string;
  } | null>(null);

  const [selectedSeat, setSelectedSeat] = useState('05B');
  const [ticketIssued, setTicketIssued] = useState<{ pnr: string; duplicate: boolean } | null>(null);
  const [blindCountInput, setBlindCountInput] = useState('');
  const [blindCountSubmitted, setBlindCountSubmitted] = useState(false);
  const expectedShiftCashXaf = 285000;

  const [journalDebit, setJournalDebit] = useState('75000');
  const [journalCredit, setJournalCredit] = useState('75000');
  const [journalAccount, setJournalAccount] = useState('571100');

  const executeCommand = (permCode: string, label: string, reason?: string) => {
    const res = evaluateActionPolicy({
      role: roleCode,
      permission: permCode,
      isOffline,
    });
    const idemKey = createIdempotencyKey(mod.id);

    if (
      res.allowed &&
      (permCode.includes('initiate-provider-payment') || permCode.includes('disburse'))
    ) {
      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.demo`,
        role: roleCode,
        command: permCode,
        decision: 'DENY',
        reason: 'PSP_UNCONFIGURED_503',
      });
      setActionFeedback({
        tone: 'warning',
        text: `HTTP 503 SERVICE_UNAVAILABLE — ${t(locale, 'pspBlockedLabel')} (Idempotency-Key: ${idemKey})`,
        idempotencyKey: idemKey,
      });
      return;
    }

    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.demo`,
      role: roleCode,
      command: permCode,
      decision: res.allowed ? 'ALLOW' : 'DENY',
      reason: res.code,
    });

    if (!res.allowed) {
      setActionFeedback({
        tone: 'danger',
        text: `HTTP 403 ${res.code} — ${res.reason}`,
        idempotencyKey: idemKey,
      });
      return;
    }

    if (mod.id === 'M08' || mod.id === 'M07') {
      setTicketIssued((prev) =>
        prev ? { ...prev, duplicate: true } : { pnr: `TRP-${Date.now().toString().slice(-4)}-CM`, duplicate: false }
      );
    }

    setActionFeedback({
      tone: 'success',
      text: `Executed "${label}" in preview ledger (${res.riskTier})${reason ? ` · Reason: ${reason}` : ''} · Idempotency-Key: ${idemKey}`,
      idempotencyKey: idemKey,
    });
  };

  const handleActionClick = (action: { label: string; permission: string; method: string }) => {
    const evalRes = evaluateActionPolicy({
      role: roleCode,
      permission: action.permission,
      isOffline,
    });
    if (!evalRes.allowed) {
      executeCommand(action.permission, action.label);
      return;
    }
    if (
      action.method !== 'GET' &&
      (evalRes.riskTier === 'T2_SENSITIVE' || evalRes.riskTier === 'T3_INDEPENDENT_APPROVAL')
    ) {
      setPendingConfirm({
        label: action.label,
        permission: action.permission,
        riskTier: evalRes.riskTier,
      });
      return;
    }
    executeCommand(action.permission, action.label);
  };

  const handleSyscohadaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const d = Number(journalDebit || 0);
    const c = Number(journalCredit || 0);
    const acct = SYNTHETIC_SYSCOHADA_ACCOUNTS.find((a) => a.code === journalAccount);
    if (acct?.status !== 'ACTIVE') {
      setActionFeedback({
        tone: 'danger',
        text: `HTTP 412 PRECONDITION_FAILED — SYSCOHADA Account ${journalAccount} is DRAFT_PENDING_APPROVAL until Accountant activation.`,
      });
      return;
    }
    if (d <= 0 || d !== c) {
      setActionFeedback({
        tone: 'danger',
        text: `HTTP 422 UNBALANCED_JOURNAL — Debit (${formatXaf(d, locale)}) must equal Credit (${formatXaf(c, locale)}).`,
      });
      return;
    }
    executeCommand('accounting.m32-p03.post', `Post Balanced Journal (${formatXaf(d, locale)})`);
  };

  const renderDomainPanel = () => {
    // Group 1: Executive & Sustainability (M01, M44)
    if (mod.id === 'M01' || mod.id === 'M44') {
      const totalDist = SYNTHETIC_TRIPS.reduce((s, tr) => s + tr.distanceKm, 0);
      const totalFuel = SYNTHETIC_TRIPS.reduce((s, tr) => s + tr.fuelLitersEst, 0);
      const totalPax = SYNTHETIC_TRIPS.reduce((s, tr) => s + tr.occupiedSeats.length, 0);
      const totalCap = SYNTHETIC_TRIPS.reduce((s, tr) => s + tr.totalSeats, 0);
      const gCo2Pkm = Math.round((totalFuel * 2680) / (totalDist * Math.max(totalPax, 1)));
      const loadPct = Math.round((totalPax / Math.max(totalCap, 1)) * 100);
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label="Fleet Load Factor"
              value={`${loadPct}%`}
              detail={`${totalPax} / ${totalCap} seats sold across active departures`}
            />
            <MetricCard
              label="Carbon Intensity (Tank-to-Wheel)"
              value={`${gCo2Pkm} gCO2e/pkm`}
              detail="Benchmark 2.68 kgCO2e/L (unverified operator factor)"
              tone="warning"
            />
            <MetricCard
              label="Append-Only Audit Chain"
              value={`${auditChain.length} Events`}
              detail="SHA-256 checkpoint linked"
              tone="info"
            />
          </div>
          <div className="flex justify-end">
            <CsvExportButton
              label="Export Safe Executive CSV"
              onExport={() =>
                exportSafeCsv(
                  `transport-erp-${mod.id}.csv`,
                  ['Trip', 'Origin', 'Dest', 'Seats Sold', 'Distance km', 'Fuel L'],
                  SYNTHETIC_TRIPS.map((tr) => [
                    tr.tripCode,
                    tr.originCity,
                    tr.destCity,
                    tr.occupiedSeats.length,
                    tr.distanceKm,
                    tr.fuelLitersEst,
                  ])
                )
              }
            />
          </div>
        </div>
      );
    }

    // Group 2: Branches & Terminals (M02)
    if (mod.id === 'M02') {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3 font-semibold">Branch Code</th>
                <th className="p-3 font-semibold">Terminal Name</th>
                <th className="p-3 font-semibold">City</th>
                <th className="p-3 font-semibold">Type</th>
                <th className="p-3 font-semibold">Hours</th>
                <th className="p-3 font-semibold text-right">Counters</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_BRANCHES.map((b) => (
                <tr key={b.id} className="hover:bg-[#F6F8FA]">
                  <td className="p-3 tabular-nums font-bold">{b.code}</td>
                  <td className="p-3 font-medium">{b.name}</td>
                  <td className="p-3">{b.city}</td>
                  <td className="p-3">{b.type}</td>
                  <td className="p-3 tabular-nums">{b.hours}</td>
                  <td className="p-3 text-right tabular-nums">{b.activeCounters}</td>
                  <td className="p-3"><StatusLabel tone="success" label={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Group 3: Corridors, Pricing, Contracts, Passes & Loyalty (M03, M09-M15)
    if (['M03', 'M09', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15'].includes(mod.id)) {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3 font-semibold">Corridor</th>
                <th className="p-3 font-semibold">Origin</th>
                <th className="p-3 font-semibold">Destination</th>
                <th className="p-3 font-semibold text-right">Distance</th>
                <th className="p-3 font-semibold text-right">Standard Fare</th>
                <th className="p-3 font-semibold text-right">VIP Fare</th>
                <th className="p-3 font-semibold text-right">Daily Trips</th>
                <th className="p-3 font-semibold">Publication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_CORRIDORS.map((c) => (
                <tr key={c.corridorCode} className="hover:bg-[#F6F8FA]">
                  <td className="p-3 tabular-nums font-bold">{c.corridorCode}</td>
                  <td className="p-3">{c.origin}</td>
                  <td className="p-3">{c.destination}</td>
                  <td className="p-3 text-right tabular-nums">{c.distanceKm} km</td>
                  <td className="p-3 text-right tabular-nums">{formatXaf(c.standardFareXaf, locale)}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{formatXaf(c.vipFareXaf, locale)}</td>
                  <td className="p-3 text-right tabular-nums">{c.dailyDepartures}</td>
                  <td className="p-3"><StatusLabel tone="success" label={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Group 4: Seats, Reservations & Counter Ticketing (M06-M08)
    if (['M06', 'M07', 'M08'].includes(mod.id)) {
      const trip = SYNTHETIC_TRIPS[0];
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 erp-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#172B3A]">
                {trip.originCity} → {trip.destCity} ({trip.tripCode})
              </h3>
              <span className="tabular-nums text-xs font-bold text-[#17446B]">
                {formatXaf(trip.fareXaf, locale)}
              </span>
            </div>
            <SeatMapAndList
              totalSeats={trip.totalSeats}
              occupiedSeats={trip.occupiedSeats}
              heldSeats={trip.heldSeats}
              blockedSeats={trip.blockedSeats}
              selectedSeat={selectedSeat}
              onSelectSeat={setSelectedSeat}
            />
          </div>
          <div className="lg:col-span-5">
            {ticketIssued ? (
              <ReceiptPreview
                pnr={ticketIssued.pnr}
                passengerName={formValues.passenger_name || 'Passenger Demo'}
                routeLabel={`${trip.originCity} -> ${trip.destCity}`}
                seat={selectedSeat}
                amountXaf={trip.fareXaf}
                branchName={branchId}
                isDuplicate={ticketIssued.duplicate}
                locale={locale}
                onPrint={() => window.print()}
              />
            ) : (
              <div className="erp-panel p-4 text-xs text-[#465A69] space-y-2">
                <div className="font-semibold text-[#172B3A]">PostgreSQL GIST Seat Exclusion Rule</div>
                <p>
                  Selected seat <span className="tabular-nums font-bold">{selectedSeat}</span> enforces server-side{' '}
                  <span className="tabular-nums">int4range</span> non-overlap reservation before receipt issuance.
                </p>
              </div>
            )}
          </div>
        </div>
      );
    }

    // Group 5: Parcels & Cargo Logistics (M16-M20)
    if (['M16', 'M17', 'M18', 'M19', 'M20'].includes(mod.id)) {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3 font-semibold">Waybill</th>
                <th className="p-3 font-semibold">Sender / Phone</th>
                <th className="p-3 font-semibold">Recipient / Phone</th>
                <th className="p-3 font-semibold">Destination</th>
                <th className="p-3 font-semibold text-right">Weight</th>
                <th className="p-3 font-semibold text-right">Fee (XAF)</th>
                <th className="p-3 font-semibold">Custody Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_PARCELS.map((p) => (
                <tr key={p.waybill}>
                  <td className="p-3 tabular-nums font-bold">{p.waybill}</td>
                  <td className="p-3">
                    {p.senderName} · <span className="tabular-nums">{maskPhoneForRole(p.senderPhone, roleCode)}</span>
                  </td>
                  <td className="p-3">
                    {p.recipientName} · <span className="tabular-nums">{maskPhoneForRole(p.recipientPhone, roleCode)}</span>
                  </td>
                  <td className="p-3">{p.destCity}</td>
                  <td className="p-3 text-right tabular-nums">{p.weightKg} kg</td>
                  <td className="p-3 text-right tabular-nums font-semibold">{formatXaf(p.feeXaf, locale)}</td>
                  <td className="p-3"><StatusLabel tone="info" label={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Group 6: Fleet, Schedules, Dispatch, Maintenance, Fuel & Safety (M04, M05, M21-M28)
    if (['M04', 'M05', 'M21', 'M22', 'M23', 'M24', 'M25', 'M26', 'M27', 'M28'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3 font-semibold">Plate</th>
                  <th className="p-3 font-semibold">Coach Model</th>
                  <th className="p-3 font-semibold">Home Branch</th>
                  <th className="p-3 font-semibold text-right">Odometer</th>
                  <th className="p-3 font-semibold text-right">Next Service</th>
                  <th className="p-3 font-semibold">Safety Release</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_VEHICLES.map((v) => (
                  <tr key={v.plate} className="hover:bg-[#F6F8FA]">
                    <td className="p-3 tabular-nums font-bold">{v.plate}</td>
                    <td className="p-3">{v.model}</td>
                    <td className="p-3 tabular-nums">{v.homeBranchId}</td>
                    <td className="p-3 text-right tabular-nums">{v.odometerKm.toLocaleString()} km</td>
                    <td className="p-3 text-right tabular-nums">{v.nextServiceKm.toLocaleString()} km</td>
                    <td className="p-3">
                      <StatusLabel
                        tone={v.safetyStatus === 'CLEARED' ? 'success' : v.safetyStatus === 'WORKSHOP_HOLD' ? 'danger' : 'warning'}
                        label={v.safetyStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="erp-panel p-4 space-y-2 text-xs">
            <div className="font-bold text-[#172B3A]">Active Maintenance & Safety Work Orders (SoD Separated)</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SYNTHETIC_WORK_ORDERS.map((wo) => (
                <div key={wo.id} className="erp-panel-muted p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums font-bold text-[#172B3A]">{wo.id} · {wo.vehiclePlate}</span>
                    <StatusLabel tone={wo.status === 'RELEASED' ? 'success' : 'warning'} label={wo.status} />
                  </div>
                  <div className="text-[#465A69]">{wo.summary}</div>
                  <div className="flex justify-between pt-1">
                    <span>Mechanic: {wo.assignedMechanic}</span>
                    <span className="tabular-nums font-semibold">{formatXaf(wo.partsCostXaf, locale)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Group 7: HR, Payroll & Certifications (M29-M31)
    if (['M29', 'M30', 'M31'].includes(mod.id)) {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3 font-semibold">Employee ID</th>
                <th className="p-3 font-semibold">Full Name</th>
                <th className="p-3 font-semibold">Position</th>
                <th className="p-3 font-semibold">Branch</th>
                <th className="p-3 font-semibold">License Expiry</th>
                <th className="p-3 font-semibold text-right">Base Salary</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_EMPLOYEES.map((emp) => (
                <tr key={emp.code}>
                  <td className="p-3 tabular-nums font-bold">{emp.code}</td>
                  <td className="p-3 font-medium">{emp.fullName}</td>
                  <td className="p-3">{emp.roleTitle}</td>
                  <td className="p-3 tabular-nums">{emp.branchId}</td>
                  <td className="p-3 tabular-nums">{emp.licenseExpiry}</td>
                  <td className="p-3 text-right tabular-nums font-semibold">
                    {canSeeRestrictedSalary(roleCode) ? (
                      formatXaf(emp.baseSalaryXaf, locale)
                    ) : (
                      <span className="text-[#7A4600]">{t(locale, 'redactedField')}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <StatusLabel tone={emp.status === 'ACTIVE' ? 'success' : 'warning'} label={emp.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Group 8: Accounting SYSCOHADA & Finance (M32, M34-M39)
    if (mod.id === 'M32' || ['M34', 'M35', 'M36', 'M37', 'M38', 'M39'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          {mod.id === 'M32' && (
            <form onSubmit={handleSyscohadaSubmit} className="erp-panel p-4 space-y-3">
              <h3 className="text-sm font-bold text-[#172B3A]">
                SYSCOHADA Balanced Double-Entry Validation (Cameroon XAF)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label htmlFor="sys-acct" className="block font-semibold mb-1">SYSCOHADA Account</label>
                  <select
                    id="sys-acct"
                    value={journalAccount}
                    onChange={(e) => setJournalAccount(e.target.value)}
                    className="erp-input w-full"
                  >
                    {SYNTHETIC_SYSCOHADA_ACCOUNTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.code} — {a.name} ({a.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sys-debit" className="block font-semibold mb-1">Debit Amount (XAF)</label>
                  <input
                    id="sys-debit"
                    type="number"
                    value={journalDebit}
                    onChange={(e) => setJournalDebit(e.target.value)}
                    className="erp-input w-full tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="sys-credit" className="block font-semibold mb-1">Credit Amount (XAF)</label>
                  <input
                    id="sys-credit"
                    type="number"
                    value={journalCredit}
                    onChange={(e) => setJournalCredit(e.target.value)}
                    className="erp-input w-full tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="erp-btn-primary">
                  Validate & Post Balanced SYSCOHADA Entry
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3 font-semibold">OHADA Code</th>
                  <th className="p-3 font-semibold">Account Title</th>
                  <th className="p-3 font-semibold">Class</th>
                  <th className="p-3 font-semibold text-right">Debit (XAF)</th>
                  <th className="p-3 font-semibold text-right">Credit (XAF)</th>
                  <th className="p-3 font-semibold">Activation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_SYSCOHADA_ACCOUNTS.map((a) => (
                  <tr key={a.code}>
                    <td className="p-3 tabular-nums font-bold">{a.code}</td>
                    <td className="p-3 font-medium">{a.name}</td>
                    <td className="p-3">{a.accountClass}</td>
                    <td className="p-3 text-right tabular-nums">{formatXaf(a.debitTotalXaf, locale)}</td>
                    <td className="p-3 text-right tabular-nums">{formatXaf(a.creditTotalXaf, locale)}</td>
                    <td className="p-3">
                      <StatusLabel tone={a.status === 'ACTIVE' ? 'success' : 'warning'} label={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Group 9: Agency Cash Drawer (M33)
    if (mod.id === 'M33') {
      return (
        <div className="erp-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#172B3A]">
              Blind Cash Drawer Reconciliation (Expected amount hidden until count submitted)
            </h3>
            <StatusLabel
              tone={blindCountSubmitted ? 'info' : 'warning'}
              label={blindCountSubmitted ? 'Submitted for Branch Manager Review' : 'Blind Count Active'}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="blind-cash-input" className="block font-semibold mb-1">
                Counted Physical Cash in Drawer (XAF) *
              </label>
              <input
                id="blind-cash-input"
                type="number"
                value={blindCountInput}
                onChange={(e) => setBlindCountInput(e.target.value)}
                placeholder="Enter exact physical XAF count..."
                className="erp-input w-full tabular-nums"
              />
            </div>
            <div className="erp-panel-muted p-3 flex flex-col justify-center">
              <div className="text-[#465A69]">System Expected Total</div>
              <div className="text-base font-bold tabular-nums mt-0.5">
                {blindCountSubmitted ? formatXaf(expectedShiftCashXaf, locale) : 'HIDDEN UNTIL BLIND COUNT SUBMIT'}
              </div>
              {blindCountSubmitted && (
                <div className="text-xs font-semibold text-[#7A4600] mt-1">
                  Variance: {formatXaf(Number(blindCountInput || 0) - expectedShiftCashXaf, locale)} (Requires independent approver)
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={!blindCountInput}
            onClick={() => {
              setBlindCountSubmitted(true);
              executeCommand('cash.m33-p03.submit-count', 'Submit Blind Shift Cash Count');
            }}
            className="erp-btn-primary"
          >
            Submit Blind Cash Count
          </button>
        </div>
      );
    }

    // Group 10: CRM & Customer Support (M40-M42)
    if (['M40', 'M41', 'M42'].includes(mod.id)) {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3 font-semibold">Case ID</th>
                <th className="p-3 font-semibold">Branch</th>
                <th className="p-3 font-semibold">Customer Contact</th>
                <th className="p-3 font-semibold">Category</th>
                <th className="p-3 font-semibold">Reference</th>
                <th className="p-3 font-semibold text-right">SLA Remaining</th>
                <th className="p-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_SUPPORT_CASES.map((cs) => (
                <tr key={cs.caseId}>
                  <td className="p-3 tabular-nums font-bold">{cs.caseId}</td>
                  <td className="p-3 tabular-nums">{cs.branchId}</td>
                  <td className="p-3 tabular-nums">{cs.customerMask}</td>
                  <td className="p-3">{cs.category}</td>
                  <td className="p-3 tabular-nums">{cs.subjectRef}</td>
                  <td className="p-3 text-right tabular-nums">{cs.slaHoursRemaining} h</td>
                  <td className="p-3"><StatusLabel tone="warning" label={cs.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Group 11: Audit, Governance & Privacy (M43, M45)
    return (
      <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EDF2F6] text-[#465A69]">
            <tr>
              <th className="p-3 font-semibold">Seq</th>
              <th className="p-3 font-semibold">Actor</th>
              <th className="p-3 font-semibold">Role</th>
              <th className="p-3 font-semibold">Command</th>
              <th className="p-3 font-semibold">Decision</th>
              <th className="p-3 font-semibold">Reason</th>
              <th className="p-3 font-semibold">SHA-256 Digest</th>
              <th className="p-3 font-semibold">Timestamp (Douala)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF2F6]">
            {auditChain.map((ev) => (
              <tr key={ev.eventKey}>
                <td className="p-3 tabular-nums">{ev.seq}</td>
                <td className="p-3 font-medium">{ev.actor}</td>
                <td className="p-3">{ev.role}</td>
                <td className="p-3 tabular-nums">{ev.command}</td>
                <td className="p-3">
                  <StatusLabel tone={ev.decision === 'ALLOW' ? 'success' : 'danger'} label={ev.decision} />
                </td>
                <td className="p-3">{ev.reason}</td>
                <td className="p-3 tabular-nums text-[#465A69]">{ev.digest.slice(0, 12)}…</td>
                <td className="p-3 tabular-nums">{formatDoualaDateTime(ev.timestampIso, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="erp-btn-secondary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t(locale, 'backToWorkspace')}</span>
        </button>
        <div className="text-xs text-[#465A69] flex items-center gap-2">
          <span className="tabular-nums font-bold text-[#17446B]">{mod.id}</span>
          <span aria-hidden="true">/</span>
          <span>{mod.name}</span>
          {activePage && (
            <>
              <span aria-hidden="true">/</span>
              <span className="tabular-nums font-semibold text-[#172B3A]">{activePage.pageId}</span>
            </>
          )}
        </div>
      </div>

      <section className="erp-panel p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[24px] leading-tight font-bold text-[#172B3A]">
            {mod.id}: {mod.name}
          </h1>
          <span className="text-xs text-[#465A69] tabular-nums">
            {modulePages.length} Pages · {mod.entityCount} Entities · {mod.reports.length} Reports
          </span>
        </div>
        <p className="text-xs text-[#465A69]">{mod.scope}</p>

        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#EDF2F6]" role="tablist" aria-label="Module pages">
          {modulePages.map((pg) => {
            const active = pg.pageId === activePage?.pageId;
            const readable = canRoleReadPage(roleCode, pg.pageId, pg.readPermission);
            return (
              <button
                key={pg.pageId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedPageId(pg.pageId);
                  setActionFeedback(null);
                }}
                className={`px-3 py-2 min-h-[40px] rounded-[6px] text-xs font-semibold border whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#17446B] text-white border-[#17446B]'
                    : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
                }`}
              >
                {!readable && <LockKeyhole className="w-3 h-3 shrink-0" aria-hidden="true" />}
                <span>{pg.pageId}: {pg.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {activePage && !hasPageRead ? (
        <section role="alert" className="erp-panel p-6 border-[#E8B8B8] bg-[#FCECEC] text-[#A12222] space-y-2">
          <div className="flex items-center gap-2 font-bold text-base">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <span>HTTP 403 Forbidden — Page Read Denied ({activePage.readPermission})</span>
          </div>
          <p className="text-xs">
            Acting role <span className="font-bold">{roleCode}</span> is not in the active approved grant list for{' '}
            <span className="tabular-nums font-semibold">{activePage.pageId}</span> ({activePage.route}).
            Eligible candidate roles: {activePage.candidateRoles.join(', ')}.
          </p>
        </section>
      ) : (
        activePage && (
          <div className="space-y-6">
            {actionFeedback && (
              <FeedbackBanner
                tone={actionFeedback.tone}
                text={actionFeedback.text}
                dismissLabel={t(locale, 'dismiss')}
                onDismiss={() => setActionFeedback(null)}
              />
            )}

            <section className="erp-panel p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDF2F6] pb-3">
                <div className="space-y-1">
                  <div className="text-xs text-[#465A69]">
                    Route: <span className="tabular-nums font-semibold text-[#172B3A]">{activePage.route}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    Pattern: <span className="font-semibold text-[#172B3A]">{activePage.pattern}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#172B3A]">{activePage.title}</h2>
                  <p className="text-xs text-[#465A69]">{activePage.domainOverride}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#172B3A]">
                  {t(locale, 'pageCommandsTitle')} ({activePage.actions.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePage.actions.map((act, idx) => {
                    const policyRes = evaluateActionPolicy({
                      role: roleCode,
                      permission: act.permission,
                      isOffline,
                    });
                    return (
                      <button
                        key={act.permission}
                        type="button"
                        onClick={() => handleActionClick(act)}
                        title={policyRes.reason}
                        className={
                          !policyRes.allowed
                            ? 'erp-btn-danger inline-flex items-center gap-1.5'
                            : idx === 0
                            ? 'erp-btn-primary inline-flex items-center gap-1.5'
                            : 'erp-btn-secondary inline-flex items-center gap-1.5'
                        }
                      >
                        {!policyRes.allowed && <LockKeyhole className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activePage.fields.length > 0 && (
                <div className="pt-3 border-t border-[#EDF2F6] space-y-3">
                  <div className="text-xs font-bold text-[#172B3A]">
                    {t(locale, 'fieldSchemaTitle')} ({activePage.fields.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-5xl">
                    {activePage.fields.map((fld) => (
                      <div key={fld.fieldKey}>
                        <label
                          htmlFor={`fld-${activePage.pageId}-${fld.fieldKey}`}
                          className="block text-xs font-semibold text-[#172B3A] mb-1 capitalize"
                        >
                          {fld.label}
                        </label>
                        <input
                          id={`fld-${activePage.pageId}-${fld.fieldKey}`}
                          type={
                            fld.uiTypeHint.includes('decimal') || fld.uiTypeHint.includes('currency')
                              ? 'number'
                              : 'text'
                          }
                          value={formValues[fld.fieldKey] || ''}
                          onChange={(e) =>
                            setFormValues((prev) => ({ ...prev, [fld.fieldKey]: e.target.value }))
                          }
                          placeholder={fld.uiTypeHint.replace(/_/g, ' ')}
                          className="erp-input w-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {renderDomainPanel()}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="erp-panel p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#172B3A]">
                  {t(locale, 'officialReportsTitle')} ({mod.reports.length})
                </h3>
                <ul className="text-xs text-[#465A69] space-y-1 list-disc pl-4">
                  {mod.reports.map((rep) => (
                    <li key={rep}>{rep}</li>
                  ))}
                </ul>
              </div>
              <div className="erp-panel p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#172B3A]">
                  {t(locale, 'stateWorkflowsTitle')} ({mod.workflows.length})
                </h3>
                <div className="space-y-2">
                  {mod.workflows.map((wf) => (
                    <div key={wf.id} className="erp-panel-muted p-2.5 text-xs space-y-1">
                      <div className="font-semibold text-[#172B3A]">{wf.id}: {wf.name}</div>
                      <div className="text-[#465A69] tabular-nums">{wf.state_model}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <details className="erp-panel p-4 text-xs">
              <summary className="font-bold text-[#172B3A] cursor-pointer flex items-center justify-between">
                <span>
                  {t(locale, 'technicalEntitiesToggle')} ({mod.entities.length})
                </span>
                <ChevronDown className="w-4 h-4 text-[#465A69]" aria-hidden="true" />
              </summary>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 mt-3 border-t border-[#EDF2F6]">
                {mod.entities.map((ent) => (
                  <div key={`${ent.schema}.${ent.table}`} className="erp-panel-muted p-3 space-y-1">
                    <div className="font-bold tabular-nums text-[#172B3A]">
                      {ent.schema}.{ent.table}
                    </div>
                    <div className="text-[#465A69]">{ent.columns.join(' · ')}</div>
                  </div>
                ))}
              </div>
            </details>
          </div>
        )
      )}

      <ConfirmActionDialog
        open={Boolean(pendingConfirm)}
        title={pendingConfirm?.label || ''}
        objectRef={activePage?.pageId || mod.id}
        branchId={branchId}
        riskTier={pendingConfirm?.riskTier || 'T2_SENSITIVE'}
        requiresReason={true}
        locale={locale}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={(reason) => {
          if (pendingConfirm) {
            executeCommand(pendingConfirm.permission, pendingConfirm.label, reason);
          }
          setPendingConfirm(null);
        }}
      />
    </div>
  );
};
