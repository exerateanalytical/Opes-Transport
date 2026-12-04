import React, { useState, useMemo, useEffect } from 'react';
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
import {
  BackendConnectionStatus,
  exportSafeCsv,
  createIdempotencyKey,
  executeModuleCommandApi,
  fetchModuleEntityRowsApi,
  insertModuleEntityRowApi,
  postSyscohadaJournalApi,
  submitBlindCashCountApi,
} from '../../api/erpClient';
import {
  StatusLabel,
  FeedbackBanner,
  MetricCard,
  ConfirmActionDialog,
  SeatMapAndList,
  ReceiptPreview,
  CsvExportButton,
} from '../ui/SharedPrimitives';
import { ArrowLeft, ShieldAlert, LockKeyhole } from 'lucide-react';

interface ModulePageRendererProps {
  moduleId: string;
  initialPageId?: string;
  roleCode: string;
  branchId: string;
  locale: LocaleCode;
  isOffline: boolean;
  backendStatus: BackendConnectionStatus;
  auditChain: AuditChainEntry[];
  onBack: () => void;
  onRecordAudit: (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => void;
}

const SPARE_PARTS_STOCK = [
  { sku: 'TYR-295-80R225', name: 'Michelin Coach Tyre 295/80R22.5', bin: 'DLA-S01', qty: 14, reorderLevel: 8, unitCostXaf: 245000, status: 'IN_STOCK' },
  { sku: 'BRK-ACT-TRV09', name: 'Rear Air-Brake Actuator Assembly', bin: 'DLA-B04', qty: 2, reorderLevel: 4, unitCostXaf: 185000, status: 'LOW_STOCK' },
  { sku: 'FLT-DSL-6122', name: 'Yutong High-Flow Diesel Filter Kit', bin: 'YAO-F02', qty: 22, reorderLevel: 10, unitCostXaf: 28500, status: 'IN_STOCK' },
  { sku: 'LUB-15W40-200', name: 'Heavy Diesel Engine Oil 15W-40 (20L)', bin: 'BAF-L01', qty: 5, reorderLevel: 6, unitCostXaf: 72000, status: 'LOW_STOCK' },
];

const TREASURY_ACCOUNTS = [
  { bank: 'Afriland First Bank — Central Collection', currency: 'XAF', balanceXaf: 24800000, pendingSweepXaf: 3150000, status: 'RECONCILED' },
  { bank: 'Société Générale Cameroun — Payroll & Ops', currency: 'XAF', balanceXaf: 14200000, pendingSweepXaf: 0, status: 'RECONCILED' },
  { bank: 'MTN Mobile Money Merchant Escrow', currency: 'XAF', balanceXaf: 1850000, pendingSweepXaf: 420000, status: 'PENDING_SETTLEMENT' },
  { bank: 'Orange Money Merchant Escrow', currency: 'XAF', balanceXaf: 1290000, pendingSweepXaf: 310000, status: 'PENDING_SETTLEMENT' },
];

const BUDGET_ALLOCATIONS = [
  { department: 'Fleet Fuel & Lubricants', allocatedXaf: 18000000, spentXaf: 12450000, status: 'ON_TRACK' },
  { department: 'Workshop Parts & Maintenance', allocatedXaf: 9500000, spentXaf: 7820000, status: 'NEAR_LIMIT' },
  { department: 'Terminal Operations & Utilities', allocatedXaf: 6200000, spentXaf: 4100000, status: 'ON_TRACK' },
  { department: 'Staff Salaries & CNPS', allocatedXaf: 22000000, spentXaf: 18450000, status: 'ON_TRACK' },
];

const DOCUMENT_RECORDS = [
  { ref: 'DOC-MINTRANS-2026', title: 'Interurban Passenger Transport License (MINTRANS)', owner: 'Regulatory Compliance', expiry: '2027-06-30', status: 'VALID' },
  { ref: 'DOC-INS-FLEET-01', title: 'Comprehensive Coach Fleet Insurance Policy', owner: 'Insurance Desk', expiry: '2027-02-15', status: 'VALID' },
  { ref: 'DOC-VISITE-LT914', title: 'Technical Inspection Certificate — LT-914-AB', owner: 'Safety & Workshop', expiry: '2026-12-18', status: 'RENEWAL_DUE' },
];

function friendlyPlaceholder(uiTypeHint: string): string {
  const hint = uiTypeHint.toLowerCase();
  if (hint.includes('currency') || hint.includes('decimal') || hint.includes('amount')) return 'Enter amount (XAF)';
  if (hint.includes('date')) return 'YYYY-MM-DD';
  if (hint.includes('phone')) return '+237 6...';
  if (hint.includes('email')) return 'name@company.cm';
  return 'Enter value...';
}

export const ModulePageRenderer: React.FC<ModulePageRendererProps> = ({
  moduleId,
  initialPageId,
  roleCode,
  branchId,
  locale,
  isOffline,
  backendStatus,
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

  useEffect(() => {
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

  const [corpCreditAccount, setCorpCreditAccount] = useState('CFAO Mobility Cameroun');
  const [corpHoldAmount, setCorpHoldAmount] = useState('250000');
  const [warehouseBinCode, setWarehouseBinCode] = useState('BIN-YAO-A04');
  const [fuelLiters, setFuelLiters] = useState('145');
  const [fuelVehicle, setFuelVehicle] = useState(SYNTHETIC_VEHICLES[0].plate);
  const [selectedWoId, setSelectedWoId] = useState(SYNTHETIC_WORK_ORDERS[0].id);
  const [claimDecisionNote, setClaimDecisionNote] = useState('');
  const [promoCode, setPromoCode] = useState('VACANCES-CM-10');
  const [promoDiscountPct, setPromoDiscountPct] = useState('10');
  const [purchaseVendor, setPurchaseVendor] = useState('CFAO Automotive Douala');
  const [purchasePartSku, setPurchasePartSku] = useState(SPARE_PARTS_STOCK[1].sku);
  const [purchaseQty, setPurchaseQty] = useState('10');
  const [expenseLabel, setExpenseLabel] = useState('Highway Toll & Terminal Cleaning Advance');
  const [expenseAmount, setExpenseAmount] = useState('45000');

  const primaryEntity = mod.entities[0];
  const [liveRows, setLiveRows] = useState<Record<string, unknown>[]>([]);

  const loadEntityRows = async () => {
    if (!primaryEntity || !activePage || !hasPageRead || backendStatus !== 'JAVA_CONNECTED') {
      setLiveRows([]);
      return;
    }
    const res = await fetchModuleEntityRowsApi(
      mod.id,
      primaryEntity.schema,
      primaryEntity.table,
      activePage.pageId
    );
    if (res.ok && res.data) {
      setLiveRows(res.data.rows || []);
    }
  };

  useEffect(() => {
    void loadEntityRows();
  }, [mod.id, activePage?.pageId, backendStatus, roleCode]);

  const executeCommand = async (permCode: string, label: string, reason?: string) => {
    const res = evaluateActionPolicy({
      role: roleCode,
      permission: permCode,
      isOffline,
    });
    const idemKey = createIdempotencyKey(mod.id);

    if (
      res.allowed &&
      (permCode.includes('initiate-provider-payment') || permCode.includes('disburse') || permCode.endsWith('.pay'))
    ) {
      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.user`,
        role: roleCode,
        command: permCode,
        decision: 'DENY',
        reason: 'PSP_UNCONFIGURED_503',
      });
      setActionFeedback({
        tone: 'warning',
        text: t(locale, 'pspBlockedLabel'),
      });
      return;
    }

    if (backendStatus === 'JAVA_CONNECTED') {
      const apiRes = await executeModuleCommandApi(
        mod.id,
        permCode,
        { pageId: activePage?.pageId, formValues, reason: reason || '' },
        isOffline,
        idemKey
      );
      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.live`,
        role: roleCode,
        command: permCode,
        decision: apiRes.ok ? 'ALLOW' : 'DENY',
        reason: apiRes.ok ? 'EXECUTED' : (apiRes.problem?.code || `HTTP_${apiRes.status}`),
      });
      if (!apiRes.ok) {
        setActionFeedback({
          tone: apiRes.status === 503 ? 'warning' : 'danger',
          text: apiRes.problem?.detail || 'This action is not permitted or could not be completed.',
        });
        return;
      }
      setActionFeedback({
        tone: 'success',
        text: `${label} completed successfully.`,
      });
      void loadEntityRows();
      return;
    }

    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.user`,
      role: roleCode,
      command: permCode,
      decision: res.allowed ? 'ALLOW' : 'DENY',
      reason: res.code,
    });

    if (!res.allowed) {
      setActionFeedback({
        tone: 'danger',
        text: res.reason,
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
      text: `${label} completed.${reason ? ` Note: ${reason}` : ''}`,
    });
  };

  const handleActionClick = (action: { label: string; permission: string; method: string }) => {
    const evalRes = evaluateActionPolicy({
      role: roleCode,
      permission: action.permission,
      isOffline,
    });
    if (!evalRes.allowed) {
      void executeCommand(action.permission, action.label);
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
    void executeCommand(action.permission, action.label);
  };

  const handleSyscohadaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const d = Number(journalDebit || 0);
    const c = Number(journalCredit || 0);

    if (backendStatus === 'JAVA_CONNECTED') {
      const apiRes = await postSyscohadaJournalApi(
        `JRN-${Date.now().toString().slice(-5)}`,
        `SYSCOHADA Posting ${journalAccount}`,
        [
          { accountCode: journalAccount, debitXaf: d, creditXaf: 0, branchCode: branchId },
          { accountCode: '706100', debitXaf: 0, creditXaf: c, branchCode: branchId },
        ],
        isOffline
      );
      if (!apiRes.ok) {
        setActionFeedback({
          tone: 'danger',
          text: apiRes.problem?.detail || 'Journal entry could not be posted.',
        });
        return;
      }
      setActionFeedback({
        tone: 'success',
        text: `Posted journal entry (${formatXaf(d, locale)}).`,
      });
      return;
    }

    const acct = SYNTHETIC_SYSCOHADA_ACCOUNTS.find((a) => a.code === journalAccount);
    if (acct?.status !== 'ACTIVE') {
      setActionFeedback({
        tone: 'danger',
        text: `Account ${journalAccount} is pending activation by Chief Accountant before posting.`,
      });
      return;
    }
    if (d <= 0 || d !== c) {
      setActionFeedback({
        tone: 'danger',
        text: `Debit (${formatXaf(d, locale)}) must equal Credit (${formatXaf(c, locale)}).`,
      });
      return;
    }
    void executeCommand('accounting.m32-p02.post', `Post Journal Entry (${formatXaf(d, locale)})`);
  };

  const handlePersistFormEntity = async () => {
    if (!primaryEntity || !activePage) return;
    if (backendStatus !== 'JAVA_CONNECTED') {
      setActionFeedback({
        tone: 'success',
        text: 'Record validated and saved in current session.',
      });
      return;
    }
    const perm = activePage.actions[0]?.permission || activePage.readPermission;
    const payload: Record<string, unknown> = {};
    for (const col of primaryEntity.columns) {
      if (formValues[col] !== undefined && formValues[col] !== '') {
        payload[col] = formValues[col];
      }
    }
    const res = await insertModuleEntityRowApi(mod.id, primaryEntity.schema, primaryEntity.table, perm, payload, isOffline);
    if (res.ok) {
      setActionFeedback({
        tone: 'success',
        text: 'Record saved successfully.',
      });
      void loadEntityRows();
    } else {
      setActionFeedback({
        tone: 'danger',
        text: res.problem?.detail || 'Unable to save record.',
      });
    }
  };

  const renderDomainPanel = () => {
    // 1. Executive Management & Business Intelligence (M01, M44)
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
              label="Fuel & Carbon Intensity"
              value={`${gCo2Pkm} gCO2e/pkm`}
              detail="Diesel benchmark (2.68 kgCO2e/L)"
              tone="warning"
            />
            <MetricCard
              label="Recorded Activity Events"
              value={`${auditChain.length}`}
              detail="Recent branch and HQ operations"
              tone="info"
            />
          </div>
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Corridor</th>
                  <th className="p-3.5 font-semibold text-right">Distance</th>
                  <th className="p-3.5 font-semibold text-right">Standard Fare</th>
                  <th className="p-3.5 font-semibold text-right">VIP Fare</th>
                  <th className="p-3.5 font-semibold text-right">Daily Trips</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_CORRIDORS.map((c) => (
                  <tr key={c.corridorCode} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 font-semibold">{c.origin} → {c.destination}</td>
                    <td className="p-3.5 text-right tabular-nums">{c.distanceKm} km</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(c.standardFareXaf, locale)}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(c.vipFareXaf, locale)}</td>
                    <td className="p-3.5 text-right tabular-nums">{c.dailyDepartures}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <CsvExportButton
              label="Export Report CSV"
              onExport={() =>
                exportSafeCsv(
                  `camtransport-${mod.id.toLowerCase()}.csv`,
                  ['Trip', 'Origin', 'Destination', 'Seats Sold', 'Distance km', 'Fuel L'],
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

    // 2. Branch and Terminal Management (M02)
    if (mod.id === 'M02') {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Code</th>
                <th className="p-3.5 font-semibold">Terminal Name</th>
                <th className="p-3.5 font-semibold">City</th>
                <th className="p-3.5 font-semibold">Type</th>
                <th className="p-3.5 font-semibold">Operating Hours</th>
                <th className="p-3.5 font-semibold text-right">Counters</th>
                <th className="p-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_BRANCHES.map((b) => (
                <tr key={b.id} className="hover:bg-[#F6F8FA]">
                  <td className="p-3.5 tabular-nums font-bold">{b.code}</td>
                  <td className="p-3.5 font-medium">{b.name}</td>
                  <td className="p-3.5">{b.city}</td>
                  <td className="p-3.5">{b.type}</td>
                  <td className="p-3.5 tabular-nums">{b.hours}</td>
                  <td className="p-3.5 text-right tabular-nums">{b.activeCounters}</td>
                  <td className="p-3.5"><StatusLabel tone="success" label={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 3. Route and Stop Management (M03)
    if (mod.id === 'M03') {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Corridor</th>
                <th className="p-3.5 font-semibold">Origin</th>
                <th className="p-3.5 font-semibold">Destination</th>
                <th className="p-3.5 font-semibold text-right">Distance</th>
                <th className="p-3.5 font-semibold text-right">Standard Fare</th>
                <th className="p-3.5 font-semibold text-right">VIP Fare</th>
                <th className="p-3.5 font-semibold text-right">Daily Trips</th>
                <th className="p-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_CORRIDORS.map((c) => (
                <tr key={c.corridorCode} className="hover:bg-[#F6F8FA]">
                  <td className="p-3.5 tabular-nums font-bold">{c.corridorCode}</td>
                  <td className="p-3.5">{c.origin}</td>
                  <td className="p-3.5">{c.destination}</td>
                  <td className="p-3.5 text-right tabular-nums">{c.distanceKm} km</td>
                  <td className="p-3.5 text-right tabular-nums">{formatXaf(c.standardFareXaf, locale)}</td>
                  <td className="p-3.5 text-right tabular-nums font-semibold">{formatXaf(c.vipFareXaf, locale)}</td>
                  <td className="p-3.5 text-right tabular-nums">{c.dailyDepartures}</td>
                  <td className="p-3.5"><StatusLabel tone="success" label={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 4. Trip Scheduling, GPS Telematics & Dispatch Departure Control (M04, M21, M22)
    if (['M04', 'M21', 'M22'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Trip</th>
                  <th className="p-3.5 font-semibold">Corridor</th>
                  <th className="p-3.5 font-semibold">Departure</th>
                  <th className="p-3.5 font-semibold">Coach</th>
                  <th className="p-3.5 font-semibold">Driver</th>
                  <th className="p-3.5 font-semibold text-right">Booked</th>
                  <th className="p-3.5 font-semibold">Safety Clearance</th>
                  <th className="p-3.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_TRIPS.map((tr) => (
                  <tr key={tr.id} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 tabular-nums font-bold">{tr.tripCode}</td>
                    <td className="p-3.5">{tr.originCity} → {tr.destCity}</td>
                    <td className="p-3.5 tabular-nums">{formatDoualaDateTime(tr.departureIso, locale)}</td>
                    <td className="p-3.5 tabular-nums">{tr.vehiclePlate}</td>
                    <td className="p-3.5">{tr.driverName.replace(' (DEMO)', '')}</td>
                    <td className="p-3.5 text-right tabular-nums">{tr.occupiedSeats.length}/{tr.totalSeats}</td>
                    <td className="p-3.5">
                      <StatusLabel
                        tone={tr.safetyCleared ? 'success' : 'danger'}
                        label={tr.safetyCleared ? 'Cleared' : 'Safety Hold'}
                      />
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          void executeCommand(
                            activePage?.actions[0]?.permission || 'dispatch.m22-p01.release',
                            `Dispatch check for ${tr.tripCode}`
                          )
                        }
                        className={tr.safetyCleared ? 'erp-btn-secondary py-2 min-h-[40px] text-xs' : 'erp-btn-danger py-2 min-h-[40px] text-xs'}
                      >
                        {tr.safetyCleared ? 'Release Departure' : 'Blocked'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // 5. Fares, Tariffs, Promotions & Marketing Communications (M09, M42)
    if (mod.id === 'M09' || mod.id === 'M42') {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Corridor</th>
                  <th className="p-3.5 font-semibold text-right">Standard Fare</th>
                  <th className="p-3.5 font-semibold text-right">VIP Fare</th>
                  <th className="p-3.5 font-semibold">Tariff Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_CORRIDORS.map((c) => (
                  <tr key={c.corridorCode} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 font-semibold">{c.origin} → {c.destination}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(c.standardFareXaf, locale)}</td>
                    <td className="p-3.5 text-right tabular-nums font-bold">{formatXaf(c.vipFareXaf, locale)}</td>
                    <td className="p-3.5"><StatusLabel tone="success" label={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="erp-panel p-5 space-y-4 text-sm">
            <h3 className="text-base font-bold text-[#172B3A]">Promotional Campaign Rule</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="promo-code-input" className="block font-semibold mb-1">Campaign Code</label>
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="erp-input w-full tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="promo-pct-input" className="block font-semibold mb-1">Discount (%)</label>
                <input
                  id="promo-pct-input"
                  type="number"
                  min="1"
                  max="50"
                  value={promoDiscountPct}
                  onChange={(e) => setPromoDiscountPct(e.target.value)}
                  className="erp-input w-full tabular-nums"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void executeCommand(
                  activePage?.actions[0]?.permission || 'fares.m09-p02.publish',
                  `Publish Promotion ${promoCode} (${promoDiscountPct}%)`
                )
              }
              className="erp-btn-primary"
            >
              Publish Campaign
            </button>
          </div>
        </div>
      );
    }

    // 6. Seats, Reservations, Ticketing, Boarding & Passenger Manifests (M06, M07, M08, M10, M11)
    if (['M06', 'M07', 'M08', 'M10', 'M11'].includes(mod.id)) {
      const trip = SYNTHETIC_TRIPS[0];
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 erp-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#172B3A]">
                {trip.originCity} → {trip.destCity} ({trip.tripCode})
              </h3>
              <span className="tabular-nums text-sm font-bold text-[#17446B]">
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
                passengerName={formValues.passenger_name || 'Walk-in Passenger'}
                routeLabel={`${trip.originCity} -> ${trip.destCity}`}
                seat={selectedSeat}
                amountXaf={trip.fareXaf}
                branchName={branchId}
                isDuplicate={ticketIssued.duplicate}
                locale={locale}
                onPrint={() => window.print()}
              />
            ) : (
              <div className="erp-panel p-5 text-sm text-[#465A69] space-y-2">
                <div className="font-bold text-[#172B3A]">Boarding & Seat Summary</div>
                <p>
                  Selected seat <span className="tabular-nums font-bold text-[#172B3A]">{selectedSeat}</span> ·{' '}
                  {trip.occupiedSeats.length}/{trip.totalSeats} passengers confirmed on manifest.
                </p>
              </div>
            )}
          </div>
        </div>
      );
    }

    // 7. Customer Profiles, Travel Passes, Loyalty & Corporate Accounts (M12-M15)
    if (['M12', 'M13', 'M14', 'M15'].includes(mod.id)) {
      return (
        <div className="erp-panel p-5 space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#172B3A]">
              Corporate Credit & Travel Pass Account Control
            </h3>
            <StatusLabel tone="success" label="Credit Limit Enforced" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="corp-acct-select" className="block font-semibold mb-1">Account / Pass Holder</label>
              <select
                id="corp-acct-select"
                value={corpCreditAccount}
                onChange={(e) => setCorpCreditAccount(e.target.value)}
                className="erp-input w-full"
              >
                <option value="CFAO Mobility Cameroun">CFAO Mobility Cameroun (Limit 5,000,000 XAF)</option>
                <option value="ENEO Cameroun Missions">ENEO Cameroun Missions (Limit 3,200,000 XAF)</option>
                <option value="Port Autonome de Douala">Port Autonome de Douala (Limit 4,500,000 XAF)</option>
              </select>
            </div>
            <div>
              <label htmlFor="corp-hold-amt" className="block font-semibold mb-1">Allocation / Pass Credit (XAF)</label>
              <input
                id="corp-hold-amt"
                type="number"
                value={corpHoldAmount}
                onChange={(e) => setCorpHoldAmount(e.target.value)}
                className="erp-input w-full tabular-nums"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void executeCommand(
                activePage?.actions[0]?.permission || 'corporate.m15-p02.allocate-budget',
                `Authorize Allocation (${formatXaf(Number(corpHoldAmount || 0), locale)}) for ${corpCreditAccount}`
              )
            }
            className="erp-btn-primary"
          >
            Authorize Account Allocation
          </button>
        </div>
      );
    }

    // 8. Parcels & Cargo Freight (M16, M17)
    if (mod.id === 'M16' || mod.id === 'M17') {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Waybill</th>
                <th className="p-3.5 font-semibold">Sender</th>
                <th className="p-3.5 font-semibold">Recipient</th>
                <th className="p-3.5 font-semibold">Destination</th>
                <th className="p-3.5 font-semibold text-right">Weight</th>
                <th className="p-3.5 font-semibold text-right">Fee</th>
                <th className="p-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_PARCELS.map((p) => (
                <tr key={p.waybill}>
                  <td className="p-3.5 tabular-nums font-bold">{p.waybill}</td>
                  <td className="p-3.5">
                    {p.senderName} · <span className="tabular-nums text-[#465A69]">{maskPhoneForRole(p.senderPhone, roleCode)}</span>
                  </td>
                  <td className="p-3.5">
                    {p.recipientName} · <span className="tabular-nums text-[#465A69]">{maskPhoneForRole(p.recipientPhone, roleCode)}</span>
                  </td>
                  <td className="p-3.5">{p.destCity}</td>
                  <td className="p-3.5 text-right tabular-nums">{p.weightKg} kg</td>
                  <td className="p-3.5 text-right tabular-nums font-semibold">{formatXaf(p.feeXaf, locale)}</td>
                  <td className="p-3.5"><StatusLabel tone="info" label={p.status.replace(/_/g, ' ')} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 9. Luggage, Warehousing & Last-Mile Delivery (M18, M19, M20)
    if (['M18', 'M19', 'M20'].includes(mod.id)) {
      return (
        <div className="erp-panel p-5 space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#172B3A]">
              Custody, Warehouse Bins & Last-Mile Delivery
            </h3>
            <StatusLabel tone="info" label="Custody Scan Active" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="wh-bin-input" className="block font-semibold mb-1">Staging Bin / Baggage Tag</label>
              <input
                id="wh-bin-input"
                type="text"
                value={warehouseBinCode}
                onChange={(e) => setWarehouseBinCode(e.target.value)}
                className="erp-input w-full tabular-nums"
              />
            </div>
            <div className="erp-panel-muted p-4 flex flex-col justify-center">
              <div className="text-[#465A69] text-xs">Active Reference</div>
              <div className="font-bold tabular-nums text-[#172B3A]">
                {SYNTHETIC_PARCELS[0].waybill} · {SYNTHETIC_PARCELS[0].destCity}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              void executeCommand(
                activePage?.actions[0]?.permission || 'parcels.m16-p03.scan-transfer',
                `Update Custody Scan (${SYNTHETIC_PARCELS[0].waybill} in ${warehouseBinCode})`
              )
            }
            className="erp-btn-primary"
          >
            Confirm Custody & Delivery Scan
          </button>
        </div>
      );
    }

    // 10. Drivers & Crew Management (M23)
    if (mod.id === 'M23') {
      const crew = SYNTHETIC_EMPLOYEES.filter((e) => e.roleTitle.toLowerCase().includes('driver'));
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Crew ID</th>
                <th className="p-3.5 font-semibold">Full Name</th>
                <th className="p-3.5 font-semibold">Role</th>
                <th className="p-3.5 font-semibold">Home Terminal</th>
                <th className="p-3.5 font-semibold">Category D License Expiry</th>
                <th className="p-3.5 font-semibold">Duty Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {crew.map((emp) => (
                <tr key={emp.code}>
                  <td className="p-3.5 tabular-nums font-bold">{emp.code}</td>
                  <td className="p-3.5 font-medium">{emp.fullName.replace(' (DEMO)', '')}</td>
                  <td className="p-3.5">{emp.roleTitle}</td>
                  <td className="p-3.5 tabular-nums">{emp.branchId}</td>
                  <td className="p-3.5 tabular-nums">{emp.licenseExpiry}</td>
                  <td className="p-3.5">
                    <StatusLabel tone={emp.status === 'ACTIVE' ? 'success' : 'warning'} label={emp.status.replace(/_/g, ' ')} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 11. Fuel, Consumption & Fuel Cards (M24)
    if (mod.id === 'M24') {
      return (
        <div className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h3 className="text-base font-bold text-[#172B3A]">Fuel Voucher & Consumption Log</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="fuel-vehicle" className="block font-semibold mb-1">Coach Plate</label>
              <select
                id="fuel-vehicle"
                value={fuelVehicle}
                onChange={(e) => setFuelVehicle(e.target.value)}
                className="erp-input w-full tabular-nums"
              >
                {SYNTHETIC_VEHICLES.map((v) => (
                  <option key={v.plate} value={v.plate}>{v.plate} · {v.model}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fuel-liters" className="block font-semibold mb-1">Dispensed Diesel (Liters)</label>
              <input
                id="fuel-liters"
                type="number"
                value={fuelLiters}
                onChange={(e) => setFuelLiters(e.target.value)}
                className="erp-input w-full tabular-nums"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-[#465A69]">
              Alerts trigger automatically when tank consumption deviates over 4.0% from route baseline.
            </span>
            <button
              type="button"
              onClick={() =>
                void executeCommand(
                  activePage?.actions[0]?.permission || 'fuel.m24-p01.issue',
                  `Record ${fuelLiters}L Fuel Voucher for ${fuelVehicle}`
                )
              }
              className="erp-btn-primary"
            >
              Issue Fuel Voucher
            </button>
          </div>
        </div>
      );
    }

    // 12. Fleet Registry, Preventive Maintenance & Workshop Work Orders (M05, M25, M26)
    if (['M05', 'M25', 'M26'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Plate</th>
                  <th className="p-3.5 font-semibold">Coach Model</th>
                  <th className="p-3.5 font-semibold">Branch</th>
                  <th className="p-3.5 font-semibold text-right">Odometer</th>
                  <th className="p-3.5 font-semibold text-right">Next Service</th>
                  <th className="p-3.5 font-semibold">Roadworthiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_VEHICLES.map((v) => (
                  <tr key={v.plate} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 tabular-nums font-bold">{v.plate}</td>
                    <td className="p-3.5">{v.model}</td>
                    <td className="p-3.5 tabular-nums">{v.homeBranchId}</td>
                    <td className="p-3.5 text-right tabular-nums">{v.odometerKm.toLocaleString()} km</td>
                    <td className="p-3.5 text-right tabular-nums">{v.nextServiceKm.toLocaleString()} km</td>
                    <td className="p-3.5">
                      <StatusLabel
                        tone={v.safetyStatus === 'CLEARED' ? 'success' : v.safetyStatus === 'WORKSHOP_HOLD' ? 'danger' : 'warning'}
                        label={v.safetyStatus.replace(/_/g, ' ')}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="erp-panel p-5 space-y-3 text-sm max-w-2xl">
            <div className="font-bold text-[#172B3A]">Workshop Work Order Release</div>
            <div className="flex flex-wrap gap-3">
              <select
                aria-label="Select work order"
                value={selectedWoId}
                onChange={(e) => setSelectedWoId(e.target.value)}
                className="erp-input flex-1 min-w-[260px]"
              >
                {SYNTHETIC_WORK_ORDERS.map((wo) => (
                  <option key={wo.id} value={wo.id}>
                    {wo.id} · {wo.vehiclePlate} ({wo.status.replace(/_/g, ' ')})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  void executeCommand(
                    activePage?.actions[0]?.permission || 'safety.m39-p03.verify',
                    `Verify Safety Release for ${selectedWoId}`
                  )
                }
                className="erp-btn-primary"
              >
                Verify Safety Release
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 13. Spare Parts, Tyres, Consumables Inventory & Supplier Procurement (M27, M28)
    if (mod.id === 'M27' || mod.id === 'M28') {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Part SKU</th>
                  <th className="p-3.5 font-semibold">Item Description</th>
                  <th className="p-3.5 font-semibold">Depot Bin</th>
                  <th className="p-3.5 font-semibold text-right">On Hand</th>
                  <th className="p-3.5 font-semibold text-right">Reorder Level</th>
                  <th className="p-3.5 font-semibold text-right">Unit Cost</th>
                  <th className="p-3.5 font-semibold">Stock Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SPARE_PARTS_STOCK.map((item) => (
                  <tr key={item.sku} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 tabular-nums font-bold">{item.sku}</td>
                    <td className="p-3.5 font-medium">{item.name}</td>
                    <td className="p-3.5 tabular-nums">{item.bin}</td>
                    <td className="p-3.5 text-right tabular-nums font-bold">{item.qty}</td>
                    <td className="p-3.5 text-right tabular-nums">{item.reorderLevel}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(item.unitCostXaf, locale)}</td>
                    <td className="p-3.5">
                      <StatusLabel
                        tone={item.status === 'IN_STOCK' ? 'success' : 'warning'}
                        label={item.status === 'IN_STOCK' ? 'In Stock' : 'Low Stock'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="erp-panel p-5 space-y-4 text-sm">
            <h3 className="text-base font-bold text-[#172B3A]">Create Supplier Purchase Order</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="po-vendor" className="block font-semibold mb-1">Approved Supplier</label>
                <select
                  id="po-vendor"
                  value={purchaseVendor}
                  onChange={(e) => setPurchaseVendor(e.target.value)}
                  className="erp-input w-full"
                >
                  <option value="CFAO Automotive Douala">CFAO Automotive Douala</option>
                  <option value="Cameroon Tyre Distributors">Cameroon Tyre Distributors</option>
                  <option value="Tractafric Equipments">Tractafric Equipments</option>
                </select>
              </div>
              <div>
                <label htmlFor="po-sku" className="block font-semibold mb-1">Spare Part / Consumable</label>
                <select
                  id="po-sku"
                  value={purchasePartSku}
                  onChange={(e) => setPurchasePartSku(e.target.value)}
                  className="erp-input w-full"
                >
                  {SPARE_PARTS_STOCK.map((item) => (
                    <option key={item.sku} value={item.sku}>{item.sku} — {item.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="po-qty" className="block font-semibold mb-1">Order Quantity</label>
                <input
                  id="po-qty"
                  type="number"
                  min="1"
                  value={purchaseQty}
                  onChange={(e) => setPurchaseQty(e.target.value)}
                  className="erp-input w-full tabular-nums"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void executeCommand(
                  activePage?.actions[0]?.permission || 'procurement.m28-p01.create',
                  `Submit Purchase Order (${purchaseQty} × ${purchasePartSku} to ${purchaseVendor})`
                )
              }
              className="erp-btn-primary"
            >
              Submit Purchase Order
            </button>
          </div>
        </div>
      );
    }

    // 14. HR, Attendance & Payroll (M29, M30, M31)
    if (['M29', 'M30', 'M31'].includes(mod.id)) {
      return (
        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Employee ID</th>
                <th className="p-3.5 font-semibold">Full Name</th>
                <th className="p-3.5 font-semibold">Position</th>
                <th className="p-3.5 font-semibold">Branch</th>
                <th className="p-3.5 font-semibold">CNPS Rate</th>
                <th className="p-3.5 font-semibold text-right">Base Salary</th>
                <th className="p-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_EMPLOYEES.map((emp) => (
                <tr key={emp.code}>
                  <td className="p-3.5 tabular-nums font-bold">{emp.code}</td>
                  <td className="p-3.5 font-medium">{emp.fullName.replace(' (DEMO)', '')}</td>
                  <td className="p-3.5">{emp.roleTitle}</td>
                  <td className="p-3.5 tabular-nums">{emp.branchId}</td>
                  <td className="p-3.5 tabular-nums">{emp.cnpsRatePct}%</td>
                  <td className="p-3.5 text-right tabular-nums font-semibold">
                    {canSeeRestrictedSalary(roleCode) ? (
                      formatXaf(emp.baseSalaryXaf, locale)
                    ) : (
                      <span className="text-[#7A4600]">{t(locale, 'redactedField')}</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <StatusLabel tone={emp.status === 'ACTIVE' ? 'success' : 'warning'} label={emp.status.replace(/_/g, ' ')} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 15. General Ledger & Financial Reporting (M32)
    if (mod.id === 'M32') {
      return (
        <div className="space-y-4">
          <form onSubmit={handleSyscohadaSubmit} className="erp-panel p-5 space-y-4">
            <h3 className="text-base font-bold text-[#172B3A]">
              SYSCOHADA Journal Entry (XAF)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label htmlFor="sys-acct" className="block font-semibold mb-1">Account</label>
                <select
                  id="sys-acct"
                  value={journalAccount}
                  onChange={(e) => setJournalAccount(e.target.value)}
                  className="erp-input w-full"
                >
                  {SYNTHETIC_SYSCOHADA_ACCOUNTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} — {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sys-debit" className="block font-semibold mb-1">Debit (XAF)</label>
                <input
                  id="sys-debit"
                  type="number"
                  value={journalDebit}
                  onChange={(e) => setJournalDebit(e.target.value)}
                  className="erp-input w-full tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="sys-credit" className="block font-semibold mb-1">Credit (XAF)</label>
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
                Post Balanced Journal Entry
              </button>
            </div>
          </form>

          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">OHADA Code</th>
                  <th className="p-3.5 font-semibold">Account Title</th>
                  <th className="p-3.5 font-semibold">Class</th>
                  <th className="p-3.5 font-semibold text-right">Debit</th>
                  <th className="p-3.5 font-semibold text-right">Credit</th>
                  <th className="p-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_SYSCOHADA_ACCOUNTS.map((a) => (
                  <tr key={a.code}>
                    <td className="p-3.5 tabular-nums font-bold">{a.code}</td>
                    <td className="p-3.5 font-medium">{a.name}</td>
                    <td className="p-3.5">{a.accountClass}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(a.debitTotalXaf, locale)}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(a.creditTotalXaf, locale)}</td>
                    <td className="p-3.5">
                      <StatusLabel tone={a.status === 'ACTIVE' ? 'success' : 'warning'} label={a.status === 'ACTIVE' ? 'Active' : 'Pending Approval'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // 16. Cashier Shifts, Cash and Collections (M33)
    if (mod.id === 'M33') {
      return (
        <div className="erp-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#172B3A]">
              Shift Cash Drawer Reconciliation
            </h3>
            <StatusLabel
              tone={blindCountSubmitted ? 'info' : 'warning'}
              label={blindCountSubmitted ? 'Submitted for Review' : 'Count Required'}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label htmlFor="blind-cash-input" className="block font-semibold mb-1">
                Physical Cash Counted in Drawer (XAF) *
              </label>
              <input
                id="blind-cash-input"
                type="number"
                value={blindCountInput}
                onChange={(e) => setBlindCountInput(e.target.value)}
                placeholder="Enter exact drawer count..."
                className="erp-input w-full tabular-nums"
              />
            </div>
            <div className="erp-panel-muted p-4 flex flex-col justify-center">
              <div className="text-[#465A69] text-xs">Expected Shift Cash</div>
              <div className="text-base font-bold tabular-nums mt-0.5">
                {blindCountSubmitted ? formatXaf(expectedShiftCashXaf, locale) : 'Revealed after count submission'}
              </div>
              {blindCountSubmitted && (
                <div className="text-xs font-semibold text-[#7A4600] mt-1">
                  Variance: {formatXaf(Number(blindCountInput || 0) - expectedShiftCashXaf, locale)}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={!blindCountInput || isOffline}
            onClick={async () => {
              if (backendStatus === 'JAVA_CONNECTED') {
                const res = await submitBlindCashCountApi('92000000-0000-0000-0000-000000000001', Number(blindCountInput), isOffline);
                if (!res.ok) {
                  setActionFeedback({ tone: 'danger', text: res.problem?.detail || 'Cash count submission rejected.' });
                  return;
                }
                setBlindCountSubmitted(true);
                setActionFeedback({ tone: 'success', text: 'Shift cash count saved for branch manager review.' });
                return;
              }
              setBlindCountSubmitted(true);
              void executeCommand('cash.m33-p03.submit-count', 'Submit Shift Cash Count');
            }}
            className="erp-btn-primary"
          >
            Submit Cash Count
          </button>
        </div>
      );
    }

    // 17. Treasury, Expenses, Budgets & Fixed Assets (M34, M35, M36, M37)
    if (['M34', 'M35', 'M36', 'M37'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">{mod.id === 'M36' ? 'Department Budget' : 'Treasury Account'}</th>
                  <th className="p-3.5 font-semibold text-right">{mod.id === 'M36' ? 'Allocated (XAF)' : 'Cleared Balance'}</th>
                  <th className="p-3.5 font-semibold text-right">{mod.id === 'M36' ? 'Actual Spend' : 'Pending Settlement'}</th>
                  <th className="p-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {mod.id === 'M36'
                  ? BUDGET_ALLOCATIONS.map((b) => (
                      <tr key={b.department}>
                        <td className="p-3.5 font-medium">{b.department}</td>
                        <td className="p-3.5 text-right tabular-nums">{formatXaf(b.allocatedXaf, locale)}</td>
                        <td className="p-3.5 text-right tabular-nums font-bold">{formatXaf(b.spentXaf, locale)}</td>
                        <td className="p-3.5">
                          <StatusLabel tone={b.status === 'ON_TRACK' ? 'success' : 'warning'} label={b.status.replace(/_/g, ' ')} />
                        </td>
                      </tr>
                    ))
                  : TREASURY_ACCOUNTS.map((tr) => (
                      <tr key={tr.bank}>
                        <td className="p-3.5 font-medium">{tr.bank}</td>
                        <td className="p-3.5 text-right tabular-nums font-bold">{formatXaf(tr.balanceXaf, locale)}</td>
                        <td className="p-3.5 text-right tabular-nums">{formatXaf(tr.pendingSweepXaf, locale)}</td>
                        <td className="p-3.5">
                          <StatusLabel tone={tr.status === 'RECONCILED' ? 'success' : 'warning'} label={tr.status.replace(/_/g, ' ')} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <div className="erp-panel p-5 space-y-3 text-sm">
            <h3 className="text-base font-bold text-[#172B3A]">
              {mod.id === 'M35' ? 'Submit Expense Advance or Reimbursement' : 'Treasury Settlement / Expenditure Request'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="exp-label" className="block font-semibold mb-1">Description</label>
                <input
                  id="exp-label"
                  type="text"
                  value={expenseLabel}
                  onChange={(e) => setExpenseLabel(e.target.value)}
                  className="erp-input w-full"
                />
              </div>
              <div>
                <label htmlFor="exp-amt" className="block font-semibold mb-1">Amount (XAF)</label>
                <input
                  id="exp-amt"
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="erp-input w-full tabular-nums"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void executeCommand(
                  activePage?.actions[0]?.permission || 'expenses.m35-p01.submit',
                  `Submit ${expenseLabel} (${formatXaf(Number(expenseAmount || 0), locale)})`
                )
              }
              className="erp-btn-primary"
            >
              Submit for Approval
            </button>
          </div>
        </div>
      );
    }

    // 18. Insurance, Safety Incidents, Regulatory Compliance & Customer Support (M38-M41)
    if (['M38', 'M39', 'M40', 'M41'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Reference ID</th>
                  <th className="p-3.5 font-semibold">Branch</th>
                  <th className="p-3.5 font-semibold">Contact</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Subject</th>
                  <th className="p-3.5 font-semibold text-right">SLA Remaining</th>
                  <th className="p-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_SUPPORT_CASES.map((cs) => (
                  <tr key={cs.caseId}>
                    <td className="p-3.5 tabular-nums font-bold">{cs.caseId}</td>
                    <td className="p-3.5 tabular-nums">{cs.branchId}</td>
                    <td className="p-3.5 tabular-nums">{cs.customerMask}</td>
                    <td className="p-3.5">{cs.category.replace(/_/g, ' ')}</td>
                    <td className="p-3.5 tabular-nums">{cs.subjectRef}</td>
                    <td className="p-3.5 text-right tabular-nums">{cs.slaHoursRemaining} h</td>
                    <td className="p-3.5"><StatusLabel tone="warning" label={cs.status.replace(/_/g, ' ')} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="erp-panel p-5 flex flex-wrap items-end gap-3 text-sm">
            <div className="flex-1 min-w-[240px]">
              <label htmlFor="claim-note" className="block font-semibold mb-1">Resolution / Inspection Note</label>
              <input
                id="claim-note"
                type="text"
                value={claimDecisionNote}
                onChange={(e) => setClaimDecisionNote(e.target.value)}
                placeholder="Enter resolution or inspection summary..."
                className="erp-input w-full"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                void executeCommand(
                  activePage?.actions[0]?.permission || 'support.m41-p02.resolve',
                  'Record Resolution Note',
                  claimDecisionNote || 'Case updated'
                )
              }
              className="erp-btn-primary"
            >
              Submit Update
            </button>
          </div>
        </div>
      );
    }

    // 19. Documents, Records & System Administration (M43, M45)
    return (
      <div className="space-y-4">
        {mod.id === 'M43' && (
          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Document Ref</th>
                  <th className="p-3.5 font-semibold">Title</th>
                  <th className="p-3.5 font-semibold">Owner</th>
                  <th className="p-3.5 font-semibold">Expiry Date</th>
                  <th className="p-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {DOCUMENT_RECORDS.map((doc) => (
                  <tr key={doc.ref}>
                    <td className="p-3.5 tabular-nums font-bold">{doc.ref}</td>
                    <td className="p-3.5 font-medium">{doc.title}</td>
                    <td className="p-3.5">{doc.owner}</td>
                    <td className="p-3.5 tabular-nums">{doc.expiry}</td>
                    <td className="p-3.5">
                      <StatusLabel tone={doc.status === 'VALID' ? 'success' : 'warning'} label={doc.status.replace(/_/g, ' ')} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EDF2F6] text-[#465A69]">
              <tr>
                <th className="p-3.5 font-semibold">Event #</th>
                <th className="p-3.5 font-semibold">User</th>
                <th className="p-3.5 font-semibold">Role</th>
                <th className="p-3.5 font-semibold">Action</th>
                <th className="p-3.5 font-semibold">Outcome</th>
                <th className="p-3.5 font-semibold">Time (Douala)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {auditChain.map((ev) => (
                <tr key={ev.eventKey}>
                  <td className="p-3.5 tabular-nums">{ev.seq}</td>
                  <td className="p-3.5 font-medium">{ev.actor}</td>
                  <td className="p-3.5">{ev.role}</td>
                  <td className="p-3.5">{ev.command}</td>
                  <td className="p-3.5">
                    <StatusLabel tone={ev.decision === 'ALLOW' ? 'success' : 'danger'} label={ev.decision} />
                  </td>
                  <td className="p-3.5 tabular-nums">{formatDoualaDateTime(ev.timestampIso, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
        <div className="text-sm text-[#465A69] flex items-center gap-2">
          <span>{mod.name}</span>
          {activePage && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#172B3A]">{activePage.title}</span>
            </>
          )}
        </div>
      </div>

      <section className="erp-panel p-5 space-y-3">
        <h1 className="text-2xl leading-tight font-bold text-[#172B3A]">
          {mod.name}
        </h1>
        <p className="text-sm text-[#465A69]">{mod.scope}</p>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EDF2F6]" role="tablist" aria-label="Module sections">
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
                className={`px-3.5 py-2 min-h-[44px] rounded-[6px] text-sm font-semibold border whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  active
                    ? 'bg-[#17446B] text-white border-[#17446B]'
                    : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
                }`}
              >
                {!readable && <LockKeyhole className="w-4 h-4 shrink-0" aria-hidden="true" />}
                <span>{pg.title}</span>
              </button>
            );
          })}
        </div>
      </section>

      {activePage && !hasPageRead ? (
        <section role="alert" className="erp-panel p-6 border-[#E8B8B8] bg-[#FCECEC] text-[#A12222] space-y-2">
          <div className="flex items-center gap-2 font-bold text-base">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            <span>Access Restricted</span>
          </div>
          <p className="text-sm">
            Your active role does not have permission to view <strong>{activePage.title}</strong>.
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

            <section className="erp-panel p-5 space-y-5">
              <div className="border-b border-[#EDF2F6] pb-3">
                <h2 className="text-lg font-bold text-[#172B3A]">{activePage.title}</h2>
              </div>

              {activePage.actions.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-sm font-bold text-[#172B3A]">
                    {t(locale, 'pageCommandsTitle')}
                  </div>
                  <div className="flex flex-wrap gap-2.5">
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
                              ? 'erp-btn-danger inline-flex items-center gap-2'
                              : idx === 0
                              ? 'erp-btn-primary inline-flex items-center gap-2'
                              : 'erp-btn-secondary inline-flex items-center gap-2'
                          }
                        >
                          {!policyRes.allowed && <LockKeyhole className="w-4 h-4" aria-hidden="true" />}
                          <span>{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activePage.fields.length > 0 && (
                <div className="pt-4 border-t border-[#EDF2F6] space-y-4">
                  <div className="text-sm font-bold text-[#172B3A]">
                    {t(locale, 'fieldSchemaTitle')}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl">
                    {activePage.fields.map((fld) => (
                      <div key={fld.fieldKey}>
                        <label
                          htmlFor={`fld-${activePage.pageId}-${fld.fieldKey}`}
                          className="block text-sm font-semibold text-[#172B3A] mb-1 capitalize"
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
                          placeholder={friendlyPlaceholder(fld.uiTypeHint)}
                          className="erp-input w-full"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handlePersistFormEntity()}
                      className="erp-btn-primary"
                    >
                      Save Record
                    </button>
                  </div>
                </div>
              )}
            </section>

            {renderDomainPanel()}

            {backendStatus === 'JAVA_CONNECTED' && liveRows.length > 0 && (
              <section className="erp-panel p-5 space-y-3">
                <h3 className="text-base font-bold text-[#172B3A]">Saved Records</h3>
                <div className="overflow-x-auto border border-[#D6DFE7] rounded-[6px]">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#EDF2F6] text-[#465A69]">
                      <tr>
                        {Object.keys(liveRows[0]).slice(0, 6).map((col) => (
                          <th key={col} className="p-3 font-semibold capitalize">
                            {col.replace(/_/g, ' ')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF2F6]">
                      {liveRows.map((row, idx) => (
                        <tr key={idx}>
                          {Object.keys(liveRows[0]).slice(0, 6).map((col) => (
                            <td key={col} className="p-3 tabular-nums">{String(row[col] ?? '')}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )
      )}

      <ConfirmActionDialog
        open={Boolean(pendingConfirm)}
        title={pendingConfirm?.label || ''}
        objectRef={activePage?.title || mod.name}
        branchId={branchId}
        requiresReason={true}
        locale={locale}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={(reason) => {
          if (pendingConfirm) {
            void executeCommand(pendingConfirm.permission, pendingConfirm.label, reason);
          }
          setPendingConfirm(null);
        }}
      />
    </div>
  );
};
