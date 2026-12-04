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
  SYNTHETIC_SUPPLIERS,
  SYNTHETIC_CORPORATE_CLIENTS,
  EmployeeRecord,
  VehicleRecord,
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
  AnalyticsDonutChart,
  AgencyLetterheadConfig,
  QuickPopupModal,
} from '../ui/SharedPrimitives';
import { QrCodeDisplay } from '../ui/QrCodeDisplay';
import {
  DocumentTemplatePayload,
  DocumentTemplateKind,
  triggerCleanDocumentPrint,
} from '../documents/DocumentTemplateModal';
import { Entity360Modal, Entity360Target } from './Entity360Modal';
import {
  ArrowLeft,
  ShieldAlert,
  LockKeyhole,
  Plus,
  Eye,
  FileText,
  Printer,
  CheckCircle2,
  Send,
  Bus,
  UserPlus,
  ShoppingCart,
  Fuel,
  Megaphone,
  Receipt,
  Briefcase,
  ShieldCheck,
  FilePlus2,
  QrCode,
  ClipboardCheck,
  ScanLine,
  Play,
} from 'lucide-react';

interface ModulePageRendererProps {
  moduleId: string;
  initialPageId?: string;
  roleCode: string;
  branchId: string;
  locale: LocaleCode;
  isOffline: boolean;
  backendStatus: BackendConnectionStatus;
  auditChain: AuditChainEntry[];
  letterhead: AgencyLetterheadConfig;
  formDrafts: Record<string, Record<string, string>>;
  onSaveDraft: (draftKey: string, values: Record<string, string>) => void;
  onOpenDocument: (doc: DocumentTemplatePayload) => void;
  onVerifyQr: (docRef: string, docType: string) => void;
  onBack: () => void;
  onRecordAudit: (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => void;
}

type PopupFormKind =
  | null
  | 'PAGE_RECORD'
  | 'ADD_EMPLOYEE'
  | 'ADD_VEHICLE'
  | 'CREATE_PO'
  | 'FUEL_VOUCHER'
  | 'PROMO_CAMPAIGN'
  | 'EXPENSE_CLAIM'
  | 'CORP_ALLOCATION'
  | 'QUOTATION_PROFORMA'
  | 'PROJECT_CHARTER'
  | 'SAFETY_UPDATE';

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

const TEMPLATE_CATALOG: {
  kind: DocumentTemplateKind;
  title: string;
  workflowHint: string;
  sample: DocumentTemplatePayload;
}[] = [
  {
    kind: 'QUOTATION',
    title: 'Commercial Quotation (Devis)',
    workflowHint: 'M15 · Corporate & Charter Sales',
    sample: {
      kind: 'QUOTATION',
      docRef: 'QUO-2026-1190',
      recipientTitle: 'CFAO Mobility Cameroun',
      recipientSubtitle: 'NIU: M029100018824B · Attn: Mme Clarisse Ngono',
      subjectLine: 'Corporate VIP Interurban Travel Passes & Charter Quotation',
      issueDate: '2026-12-03',
      validUntilOrPeriod: 'Valid 30 Days',
      lineItems: [
        { description: 'VIP Corridor Vouchers (Yaoundé ↔ Douala)', qty: 40, unitPriceXaf: 15000, totalXaf: 600000 },
      ],
      notes: 'Priority gate boarding and dedicated account billing.',
    },
  },
  {
    kind: 'PROFORMA_INVOICE',
    title: 'Proforma Invoice (Facture Proforma)',
    workflowHint: 'M15 / M32 · Billing & Accounts',
    sample: {
      kind: 'PROFORMA_INVOICE',
      docRef: 'PRO-2026-1102',
      recipientTitle: 'ENEO Cameroun Missions',
      recipientSubtitle: 'NIU: M018400099102C · Attn: M. Rodrigue Biya',
      subjectLine: 'Monthly Mission Travel Allocation — Proforma Invoice',
      issueDate: '2026-12-01',
      validUntilOrPeriod: 'Net 15 Days',
      lineItems: [
        { description: 'Gold Mission Network Passes (16 Staff)', qty: 16, unitPriceXaf: 57500, totalXaf: 920000 },
      ],
      notes: 'Settle via CEMAC bank transfer referencing Proforma ID.',
    },
  },
  {
    kind: 'PURCHASE_ORDER',
    title: 'Supplier Purchase Order (Bon de Commande)',
    workflowHint: 'M27 / M28 · Inventory & Procurement',
    sample: {
      kind: 'PURCHASE_ORDER',
      docRef: 'PO-2026-884',
      recipientTitle: 'CFAO Automotive Douala',
      recipientSubtitle: 'NIU: M048800019283Z · Attn: Hervé Mbarga',
      subjectLine: 'Heavy Coach Air-Brake Actuators & ABS Kits Order',
      issueDate: '2026-12-01',
      validUntilOrPeriod: 'Net 30 Days',
      lineItems: [
        { description: 'Rear Air-Brake Actuator Assembly (BRK-ACT-TRV09)', qty: 10, unitPriceXaf: 185000, totalXaf: 1850000 },
      ],
      notes: 'Deliver goods to Douala Akwa Central Depot with signed delivery note.',
    },
  },
  {
    kind: 'EMPLOYMENT_CONTRACT',
    title: 'Employment Contract (Contrat de Travail CDI)',
    workflowHint: 'M29 · Human Resources',
    sample: {
      kind: 'EMPLOYMENT_CONTRACT',
      docRef: 'CTR-EMP-0012-2026',
      recipientTitle: "Samuel Eto'o Ndong",
      recipientSubtitle: 'Senior Coach Driver · YAO-MVA',
      subjectLine: 'Cameroon Labor Code Employment Agreement (CDI)',
      issueDate: '2019-03-11',
      validUntilOrPeriod: 'Permanent Full-Time',
      lineItems: [
        { description: 'Base Monthly Salary', qty: 1, unitPriceXaf: 385000, totalXaf: 385000 },
        { description: 'Route & Safety Allowance', qty: 1, unitPriceXaf: 65000, totalXaf: 65000 },
      ],
      notes: 'Signed under Cameroon Labor Code & CNPS social security affiliation.',
    },
  },
  {
    kind: 'PAYSLIP',
    title: 'Certified Monthly Payslip (Bulletin de Paie)',
    workflowHint: 'M31 · Payroll & CNPS (Salary RBAC)',
    sample: {
      kind: 'PAYSLIP',
      docRef: 'PAY-EMP-0012-202611',
      recipientTitle: "Samuel Eto'o Ndong",
      recipientSubtitle: 'CNPS: CM-329-004182-7 · YAO-MVA',
      subjectLine: 'Certified Monthly Pay Statement — November 2026',
      issueDate: '2026-11-30',
      validUntilOrPeriod: '01 Nov – 30 Nov 2026',
      lineItems: [
        { description: 'Base Salary', qty: 1, unitPriceXaf: 385000, totalXaf: 385000 },
        { description: 'Safety & Corridor Allowance', qty: 1, unitPriceXaf: 65000, totalXaf: 65000 },
        { description: 'CNPS Employee Deduction (4.2%)', qty: 1, unitPriceXaf: -16170, totalXaf: -16170 },
        { description: 'IRPP Withholding', qty: 1, unitPriceXaf: -38400, totalXaf: -38400 },
      ],
      notes: 'Disbursed to employee bank account.',
    },
  },
  {
    kind: 'PROJECT_CHARTER',
    title: 'Capital Project Charter & Budget Sheet',
    workflowHint: 'M36 / M37 · Budgets & Fixed Assets',
    sample: {
      kind: 'PROJECT_CHARTER',
      docRef: 'PRJ-DLA-2026-04',
      recipientTitle: 'Douala Akwa Automated Dispatch Gate Project',
      recipientSubtitle: 'Sponsor: Executive & Engineering',
      subjectLine: 'Capital Infrastructure & QR Boarding Gate Modernization',
      issueDate: '2026-11-15',
      validUntilOrPeriod: 'Q4 2026 – Q1 2027',
      lineItems: [
        { description: 'Turnstile Hardware & Thermal Gate Scanners', qty: 6, unitPriceXaf: 1150000, totalXaf: 6900000 },
        { description: 'Civil Works & Terminal Power Backup', qty: 1, unitPriceXaf: 2600000, totalXaf: 2600000 },
      ],
      notes: 'Requires Executive Committee milestone sign-off prior to disbursement.',
    },
  },
  {
    kind: 'PARCEL_WAYBILL',
    title: 'Official Parcel Custody Waybill',
    workflowHint: 'M16 – M20 · Parcels & Cargo',
    sample: {
      kind: 'PARCEL_WAYBILL',
      docRef: 'WB-YAO-88412',
      recipientTitle: 'Grace Foncha (Recipient)',
      recipientSubtitle: 'Sender: Etienne Mballa · Dest: Douala Akwa',
      subjectLine: 'Express Interurban Parcel Custody Waybill (14.5 kg)',
      issueDate: '2026-12-03',
      validUntilOrPeriod: 'IN TRANSIT',
      lineItems: [
        { description: 'Express Interurban Carriage (YAO-MVA → Douala Akwa)', qty: 1, unitPriceXaf: 4500, totalXaf: 4500 },
      ],
      notes: 'Recipient must present national ID and QR code at destination terminal.',
    },
  },
  {
    kind: 'SAFETY_CERTIFICATE',
    title: 'Fleet Safety & Roadworthiness Release',
    workflowHint: 'M05 / M25 / M26 / M39 · Workshop & Safety',
    sample: {
      kind: 'SAFETY_CERTIFICATE',
      docRef: 'SAF-CE-482-KT-2026',
      recipientTitle: 'Coach CE-482-KT — Yutong ZK6122H9',
      recipientSubtitle: 'Home Terminal: YAO-MVA · VIN: LZYTBTD68N1048219',
      subjectLine: 'Independent Pre-Departure Roadworthiness Certificate',
      issueDate: '2026-12-03',
      validUntilOrPeriod: 'Valid until 2027-04-20',
      lineItems: [],
      metaFields: [
        { label: 'Safety Status', value: 'CLEARED' },
        { label: 'Odometer', value: '142,850 km' },
        { label: 'Braking & Tyres Check', value: '48/48 Passed' },
      ],
      notes: 'Issued under independent Safety Officer verification.',
    },
  },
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
  letterhead,
  formDrafts,
  onSaveDraft,
  onOpenDocument,
  onVerifyQr,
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

  const [actionFeedback, setActionFeedback] = useState<{
    tone: 'success' | 'danger' | 'warning';
    text: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    label: string;
    permission: string;
    riskTier: string;
  } | null>(null);

  const [entity360Target, setEntity360Target] = useState<Entity360Target | null>(null);
  const [activePopup, setActivePopup] = useState<PopupFormKind>(null);
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string>('');

  // Dynamic session records created via popup forms
  const [employeesList, setEmployeesList] = useState<EmployeeRecord[]>(SYNTHETIC_EMPLOYEES);
  const [vehiclesList, setVehiclesList] = useState<VehicleRecord[]>(SYNTHETIC_VEHICLES);
  const [submittedRecordRefs, setSubmittedRecordRefs] = useState<Record<string, string>>({});

  // Interactive operational states
  const [selectedSeat, setSelectedSeat] = useState('05B');
  const [ticketIssued, setTicketIssued] = useState<{ pnr: string; duplicate: boolean } | null>(null);
  const [blindCountInput, setBlindCountInput] = useState('');
  const [blindCountSubmitted, setBlindCountSubmitted] = useState(false);
  const expectedShiftCashXaf = 285000;

  const [journalDebit, setJournalDebit] = useState('75000');
  const [journalCredit, setJournalCredit] = useState('75000');
  const [journalAccount, setJournalAccount] = useState('571100');
  const [warehouseBinCode, setWarehouseBinCode] = useState('BIN-YAO-A04');
  const [selectedWoId, setSelectedWoId] = useState(SYNTHETIC_WORK_ORDERS[0].id);

  const primaryEntity = mod.entities[0];
  const [liveRows, setLiveRows] = useState<Record<string, unknown>[]>([]);

  const pageDraftKey = activePage ? `PAGE_${activePage.pageId}` : 'PAGE_DEFAULT';
  const pageDraft = formDrafts[pageDraftKey] || {};

  const getDraft = (key: string, defaults: Record<string, string>): Record<string, string> => ({
    ...defaults,
    ...(formDrafts[key] || {}),
  });

  const updateDraftField = (key: string, defaults: Record<string, string>, field: string, value: string) => {
    const next = { ...getDraft(key, defaults), [field]: value };
    onSaveDraft(key, next);
    const now = new Date();
    setLastAutoSaveTime(
      `Auto-saved ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    );
  };

  const empDefaults = {
    fullName: '',
    roleTitle: 'Interurban Driver',
    branchId: branchId,
    phone: '+237 6',
    licenseExpiry: '2027-12-31',
    baseSalaryXaf: '320000',
    contractType: 'CDI',
    qualifications: 'Category D License',
  };
  const empDraft = getDraft('FORM_ADD_EMPLOYEE', empDefaults);

  const vehDefaults = {
    plate: 'CE-880-KT',
    model: 'Yutong ZK6122H9 (48 Seats)',
    homeBranchId: branchId,
    odometerKm: '45000',
    capacitySeats: '48',
    nextServiceKm: '55000',
  };
  const vehDraft = getDraft('FORM_ADD_VEHICLE', vehDefaults);

  const poDefaults = {
    vendor: SYNTHETIC_SUPPLIERS[0].name,
    sku: SPARE_PARTS_STOCK[1].sku,
    qty: '10',
    deliveryBranch: branchId,
    notes: 'Urgent workshop safety stock replenishment',
  };
  const poDraft = getDraft('FORM_CREATE_PO', poDefaults);

  const fuelDefaults = {
    vehiclePlate: SYNTHETIC_VEHICLES[0].plate,
    liters: '145',
    odometerKm: '142980',
    stationName: 'TotalEnergies Mvan',
  };
  const fuelDraft = getDraft('FORM_FUEL_VOUCHER', fuelDefaults);

  const promoDefaults = {
    code: 'VACANCES-CM-10',
    discountPct: '10',
    corridor: 'Yaoundé Mvan → Douala Akwa',
    validUntil: '2026-12-31',
  };
  const promoDraft = getDraft('FORM_PROMO_CAMPAIGN', promoDefaults);

  const corpDefaults = {
    accountName: SYNTHETIC_CORPORATE_CLIENTS[0].name,
    amountXaf: '250000',
    passCount: '20',
  };
  const corpDraft = getDraft('FORM_CORP_ALLOCATION', corpDefaults);

  const quoteDefaults = {
    docKind: 'QUOTATION',
    recipient: SYNTHETIC_CORPORATE_CLIENTS[0].name,
    subject: 'VIP Corporate Interurban Travel Package',
    description: 'VIP Round-Trip Seat Vouchers (Yaoundé ↔ Douala)',
    qty: '25',
    unitPriceXaf: '15000',
  };
  const quoteDraft = getDraft('FORM_QUOTATION_PROFORMA', quoteDefaults);

  const expenseDefaults = {
    description: 'Highway Toll & Terminal Cleaning Advance',
    amountXaf: '45000',
    category: 'Terminal Operations',
  };
  const expenseDraft = getDraft('FORM_EXPENSE_CLAIM', expenseDefaults);

  const charterDefaults = {
    projectName: 'Bafoussam Automated BaggageBay Expansion',
    budgetXaf: '8500000',
    period: 'Q1–Q2 2027',
  };
  const charterDraft = getDraft('FORM_PROJECT_CHARTER', charterDefaults);

  const safetyDefaults = {
    caseRef: SYNTHETIC_SUPPORT_CASES[0].caseId,
    note: '',
  };
  const safetyDraft = getDraft('FORM_SAFETY_UPDATE', safetyDefaults);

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
        { pageId: activePage?.pageId, formValues: pageDraft, reason: reason || '' },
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

  const handlePersistPageRecord = async () => {
    const newRef = `REC-${mod.id}-${Date.now().toString().slice(-5)}`;
    setSubmittedRecordRefs((prev) => ({ ...prev, [pageDraftKey]: newRef }));

    if (!primaryEntity || !activePage || backendStatus !== 'JAVA_CONNECTED') {
      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.user`,
        role: roleCode,
        command: `${mod.id.toLowerCase()}.record.submit`,
        decision: 'ALLOW',
        reason: newRef,
      });
      setActionFeedback({
        tone: 'success',
        text: `Record ${newRef} saved and QR-authenticated.`,
      });
      return;
    }
    const perm = activePage.actions[0]?.permission || activePage.readPermission;
    const payload: Record<string, unknown> = {};
    for (const col of primaryEntity.columns) {
      if (pageDraft[col] !== undefined && pageDraft[col] !== '') {
        payload[col] = pageDraft[col];
      }
    }
    const res = await insertModuleEntityRowApi(mod.id, primaryEntity.schema, primaryEntity.table, perm, payload, isOffline);
    if (res.ok) {
      setActionFeedback({
        tone: 'success',
        text: `Record ${newRef} persisted to PostgreSQL.`,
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsDonutChart
              title="Passenger Revenue Distribution by Corridor"
              totalLabel="18,450,000 XAF"
              slices={[
                { label: 'Yaoundé - Douala VIP', value: 9500000, color: '#17446B' },
                { label: 'Douala - Bafoussam Express', value: 4800000, color: '#245E9B' },
                { label: 'Yaoundé - Kribi Coastal', value: 4150000, color: '#176448' },
              ]}
            />
            <AnalyticsDonutChart
              title="Fleet Seat Utilization"
              totalLabel={`${loadPct}% Sold`}
              slices={[
                { label: 'Occupied Seats', value: totalPax, color: '#176448' },
                { label: 'Reserved / Held', value: 12, color: '#7A4600' },
                { label: 'Available Seats', value: totalCap - totalPax, color: '#D6DFE7' },
              ]}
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
                        className={`${
                          tr.safetyCleared ? 'erp-btn-secondary' : 'erp-btn-danger'
                        } py-2 min-h-[40px] text-xs inline-flex items-center gap-1.5`}
                      >
                        {tr.safetyCleared ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{tr.safetyCleared ? 'Release Departure' : 'Blocked'}</span>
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
          <div className="erp-panel p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">Corridor Fares & Promotional Rules</h3>
              <p className="text-xs text-[#465A69]">Draft campaign rules auto-save continuously in popup forms.</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup('PROMO_CAMPAIGN')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>Publish Promotional Campaign</span>
            </button>
          </div>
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
                passengerName={pageDraft.passenger_name || 'Walk-in Passenger'}
                routeLabel={`${trip.originCity} -> ${trip.destCity}`}
                seat={selectedSeat}
                amountXaf={trip.fareXaf}
                branchName={branchId}
                isDuplicate={ticketIssued.duplicate}
                locale={locale}
                letterhead={letterhead}
                onVerifyQr={onVerifyQr}
                onPrint={triggerCleanDocumentPrint}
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
        <div className="space-y-4">
          <div className="erp-panel p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">Corporate Accounts, Quotations & Travel Passes</h3>
              <p className="text-xs text-[#465A69]">Click any corporate account for 360° profile, invoices, or printable quotation/proforma.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActivePopup('QUOTATION_PROFORMA')}
                className="erp-btn-secondary inline-flex items-center gap-2"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>New Quotation / Proforma</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePopup('CORP_ALLOCATION')}
                className="erp-btn-primary inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Allocate Pass Credit</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Client Name</th>
                  <th className="p-3.5 font-semibold">Pass Tier</th>
                  <th className="p-3.5 font-semibold text-right">Active Passes</th>
                  <th className="p-3.5 font-semibold text-right">Credit Limit</th>
                  <th className="p-3.5 font-semibold text-right">Utilized</th>
                  <th className="p-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_CORPORATE_CLIENTS.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 font-semibold text-[#172B3A]">{c.name}</td>
                    <td className="p-3.5"><StatusLabel tone="info" label={c.passTier} /></td>
                    <td className="p-3.5 text-right tabular-nums">{c.activePasses}</td>
                    <td className="p-3.5 text-right tabular-nums">{formatXaf(c.creditLimitXaf, locale)}</td>
                    <td className="p-3.5 text-right tabular-nums font-bold">{formatXaf(c.utilizedXaf, locale)}</td>
                    <td className="p-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setEntity360Target({ kind: 'CORPORATE', client: c })}
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>360° Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocument({
                            kind: 'QUOTATION',
                            docRef: c.recentInvoices[1]?.ref || `QUO-${c.id}-2026`,
                            recipientTitle: c.name,
                            recipientSubtitle: `NIU: ${c.niu} · Attn: ${c.contactName}`,
                            subjectLine: 'Corporate VIP Travel Passes & Charter Quotation',
                            issueDate: '2026-12-03',
                            validUntilOrPeriod: 'Valid 30 Days',
                            lineItems: [
                              { description: `${c.passTier} Monthly Pass Allocation`, qty: c.activePasses, unitPriceXaf: 35000, totalXaf: c.activePasses * 35000 },
                            ],
                            notes: 'Approved corporate credit terms apply.',
                          })
                        }
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Quote</span>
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
                <th className="p-3.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F6]">
              {SYNTHETIC_PARCELS.map((p) => (
                <tr key={p.waybill} className="hover:bg-[#F6F8FA]">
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
                  <td className="p-3.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setEntity360Target({ kind: 'PARCEL', parcel: p })}
                      className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>360° Custody</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenDocument({
                          kind: 'PARCEL_WAYBILL',
                          docRef: p.waybill,
                          recipientTitle: `Recipient: ${p.recipientName}`,
                          recipientSubtitle: `Sender: ${p.senderName} · Dest: ${p.destCity}`,
                          subjectLine: `Official Parcel Custody Waybill (${p.weightKg} kg)`,
                          issueDate: '2026-12-03',
                          validUntilOrPeriod: p.status.replace(/_/g, ' '),
                          lineItems: [
                            { description: `Express Parcel Carriage (${p.originBranchId} → ${p.destCity}, ${p.weightKg} kg)`, qty: 1, unitPriceXaf: p.feeXaf, totalXaf: p.feeXaf },
                          ],
                          notes: 'Present national ID and QR code at destination terminal.',
                        })
                      }
                      className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Waybill</span>
                    </button>
                  </td>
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
            <div className="erp-panel-muted p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[#465A69] text-xs">Active Reference</div>
                <div className="font-bold tabular-nums text-[#172B3A]">
                  {SYNTHETIC_PARCELS[0].waybill} · {SYNTHETIC_PARCELS[0].destCity}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEntity360Target({ kind: 'PARCEL', parcel: SYNTHETIC_PARCELS[0] })}
                className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>360° Timeline</span>
              </button>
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
            className="erp-btn-primary inline-flex items-center gap-2"
          >
            <ScanLine className="w-4 h-4" aria-hidden="true" />
            <span>Confirm Custody & Delivery Scan</span>
          </button>
        </div>
      );
    }

    // 10. Drivers & Crew Management (M23)
    if (mod.id === 'M23') {
      const crew = employeesList.filter((e) => e.roleTitle.toLowerCase().includes('driver'));
      return (
        <div className="space-y-4">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#172B3A]">Active Interurban Drivers & Crew</div>
            <button
              type="button"
              onClick={() => setActivePopup('ADD_EMPLOYEE')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Driver / Crew</span>
            </button>
          </div>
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
                  <th className="p-3.5 font-semibold">360° Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {crew.map((emp) => (
                  <tr key={emp.code} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 tabular-nums font-bold">{emp.code}</td>
                    <td className="p-3.5 font-medium">{emp.fullName.replace(' (DEMO)', '')}</td>
                    <td className="p-3.5">{emp.roleTitle}</td>
                    <td className="p-3.5 tabular-nums">{emp.branchId}</td>
                    <td className="p-3.5 tabular-nums">{emp.licenseExpiry}</td>
                    <td className="p-3.5">
                      <StatusLabel tone={emp.status === 'ACTIVE' ? 'success' : 'warning'} label={emp.status.replace(/_/g, ' ')} />
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setEntity360Target({ kind: 'EMPLOYEE', employee: emp })}
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>360° Profile</span>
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

    // 11. Fuel, Consumption & Fuel Cards (M24)
    if (mod.id === 'M24') {
      return (
        <div className="erp-panel p-5 space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">Fuel Vouchers & Corridor Consumption</h3>
              <p className="text-xs text-[#465A69]">
                Alerts trigger automatically when tank consumption deviates over 4.0% from route baseline.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup('FUEL_VOUCHER')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <Fuel className="w-4 h-4" aria-hidden="true" />
              <span>Issue Fuel Voucher</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SYNTHETIC_TRIPS.map((tr) => (
              <div key={tr.id} className="erp-panel-muted p-4 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#172B3A]">{tr.vehiclePlate} · {tr.tripCode}</div>
                  <div className="text-[#465A69]">{tr.originCity} → {tr.destCity} ({tr.distanceKm} km)</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-[#17446B]">{tr.fuelLitersEst} L est.</div>
                  <div className="text-[#176448]">Within 4% tolerance</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 12. Fleet Registry, Preventive Maintenance & Workshop Work Orders (M05, M25, M26)
    if (['M05', 'M25', 'M26'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#172B3A]">Coaches, Maintenance & Safety Clearance</div>
            <button
              type="button"
              onClick={() => setActivePopup('ADD_VEHICLE')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <Bus className="w-4 h-4" aria-hidden="true" />
              <span>Register Coach / Vehicle</span>
            </button>
          </div>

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
                  <th className="p-3.5 font-semibold">360° & Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {vehiclesList.map((v) => (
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
                    <td className="p-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setEntity360Target({ kind: 'VEHICLE', vehicle: v })}
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>360° Coach</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocument({
                            kind: 'SAFETY_CERTIFICATE',
                            docRef: `SAF-${v.plate}-2026`,
                            recipientTitle: `Coach ${v.plate} — ${v.model}`,
                            recipientSubtitle: `Home Terminal: ${v.homeBranchId}`,
                            subjectLine: 'Pre-Departure Safety & Roadworthiness Release',
                            issueDate: '2026-12-03',
                            validUntilOrPeriod: 'Until Next Service Interval',
                            lineItems: [],
                            metaFields: [
                              { label: 'Safety Status', value: v.safetyStatus.replace(/_/g, ' ') },
                              { label: 'Odometer', value: `${v.odometerKm.toLocaleString()} km` },
                            ],
                          })
                        }
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Safety Cert</span>
                      </button>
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
                className="erp-btn-primary inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Verify Safety Release</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 13. Spare Parts, Tyres, Consumables Inventory & Supplier Procurement (M27, M28)
    if (mod.id === 'M27' || mod.id === 'M28') {
      return (
        <div className="space-y-5">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">Spare Parts & Approved Supplier Procurement</h3>
              <p className="text-xs text-[#465A69]">Click any supplier for 360° order history or create an auto-saving Purchase Order.</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup('CREATE_PO')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Create Purchase Order</span>
            </button>
          </div>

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

          <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EDF2F6] text-[#465A69]">
                <tr>
                  <th className="p-3.5 font-semibold">Supplier</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">City</th>
                  <th className="p-3.5 font-semibold text-right">YTD Spend</th>
                  <th className="p-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {SYNTHETIC_SUPPLIERS.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F6F8FA]">
                    <td className="p-3.5 font-semibold">{s.name}</td>
                    <td className="p-3.5">{s.category}</td>
                    <td className="p-3.5">{s.city}</td>
                    <td className="p-3.5 text-right tabular-nums font-bold">{formatXaf(s.totalSpendXaf, locale)}</td>
                    <td className="p-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setEntity360Target({ kind: 'SUPPLIER', supplier: s })}
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>360° Supplier</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocument({
                            kind: 'PURCHASE_ORDER',
                            docRef: s.recentOrders[0]?.poNumber || 'PO-2026-884',
                            recipientTitle: s.name,
                            recipientSubtitle: `NIU: ${s.niu} · Attn: ${s.contactPerson}`,
                            subjectLine: `Supplier Purchase Order — ${s.category}`,
                            issueDate: s.recentOrders[0]?.date || '2026-12-01',
                            validUntilOrPeriod: s.paymentTerms,
                            lineItems: [
                              { description: s.suppliedItems[0] || 'Spare Parts Batch', qty: 10, unitPriceXaf: 185000, totalXaf: 1850000 },
                            ],
                            notes: 'Deliver to Douala Akwa Depot.',
                          })
                        }
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Print PO</span>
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

    // 14. HR, Attendance & Payroll (M29, M30, M31)
    if (['M29', 'M30', 'M31'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">Human Resources, Attendance & Payroll Registry</h3>
              <p className="text-xs text-[#465A69]">Click any staff member for 360° profile (shifts, qualifications, work history, contract & payslip).</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup('ADD_EMPLOYEE')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Employee</span>
            </button>
          </div>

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
                  <th className="p-3.5 font-semibold">360° & Docs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F6]">
                {employeesList.map((emp) => (
                  <tr key={emp.code} className="hover:bg-[#F6F8FA]">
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
                    <td className="p-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setEntity360Target({ kind: 'EMPLOYEE', employee: emp })}
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>360° Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocument({
                            kind: mod.id === 'M31' ? 'PAYSLIP' : 'EMPLOYMENT_CONTRACT',
                            docRef: mod.id === 'M31' ? `PAY-${emp.code}-202611` : `CTR-${emp.code}-2026`,
                            recipientTitle: emp.fullName.replace(' (DEMO)', ''),
                            recipientSubtitle: `${emp.roleTitle} · ${emp.branchId}`,
                            subjectLine: mod.id === 'M31' ? 'Monthly Certified Payslip — Nov 2026' : 'Employment Contract (CDI)',
                            issueDate: '2026-11-30',
                            validUntilOrPeriod: mod.id === 'M31' ? 'November 2026' : 'Permanent CDI',
                            lineItems: [
                              { description: 'Monthly Base Salary', qty: 1, unitPriceXaf: emp.baseSalaryXaf, totalXaf: emp.baseSalaryXaf },
                            ],
                          })
                        }
                        className="erp-btn-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{mod.id === 'M31' ? 'Payslip' : 'Contract'}</span>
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
              <button type="submit" className="erp-btn-primary inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Post Balanced Journal Entry</span>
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
            className="erp-btn-primary inline-flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Submit Cash Count</span>
          </button>
        </div>
      );
    }

    // 17. Treasury, Expenses, Budgets & Fixed Assets / Projects (M34, M35, M36, M37)
    if (['M34', 'M35', 'M36', 'M37'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">
                {mod.id === 'M36' || mod.id === 'M37' ? 'Budgets, Capital Projects & Assets' : 'Treasury Accounts & Expense Control'}
              </h3>
              <p className="text-xs text-[#465A69]">Launch auto-saving forms or generate printable Project Charters.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActivePopup('PROJECT_CHARTER')}
                className="erp-btn-secondary inline-flex items-center gap-2"
              >
                <Briefcase className="w-4 h-4" aria-hidden="true" />
                <span>New Project Charter</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePopup('EXPENSE_CLAIM')}
                className="erp-btn-primary inline-flex items-center gap-2"
              >
                <Receipt className="w-4 h-4" aria-hidden="true" />
                <span>New Expense / Advance</span>
              </button>
            </div>
          </div>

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
        </div>
      );
    }

    // 18. Insurance, Safety Incidents, Regulatory Compliance & Customer Support (M38-M41)
    if (['M38', 'M39', 'M40', 'M41'].includes(mod.id)) {
      return (
        <div className="space-y-4">
          <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#172B3A]">Compliance, Safety Incidents & Support Cases</div>
            <button
              type="button"
              onClick={() => setActivePopup('SAFETY_UPDATE')}
              className="erp-btn-primary inline-flex items-center gap-2"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>Record Case / Inspection Update</span>
            </button>
          </div>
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
        </div>
      );
    }

    // 19. Documents, Printable Templates Center & System Administration (M43, M45)
    return (
      <div className="space-y-6">
        {mod.id === 'M43' && (
          <>
            <div className="erp-panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#172B3A]">Official Printable & QR-Encoded Document Templates</h3>
                  <p className="text-xs text-[#465A69]">
                    Every document includes the active agency logo, contact header, QR verification matrix, stamp, and signature.
                  </p>
                </div>
                <StatusLabel tone="success" label="8 Templates Ready" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {TEMPLATE_CATALOG.map((tpl) => (
                  <div key={tpl.kind} className="erp-panel-muted p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#17446B]">{tpl.workflowHint}</div>
                      <div className="text-sm font-bold text-[#172B3A]">{tpl.title}</div>
                      <div className="text-xs font-mono text-[#465A69] tabular-nums">Ref: {tpl.sample.docRef}</div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#D6DFE7]">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(tpl.sample)}
                        className="erp-btn-primary min-h-[38px] px-3 py-1.5 text-xs flex-1 inline-flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Preview / Print</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onVerifyQr(tpl.sample.docRef, tpl.sample.kind)}
                        className="erp-btn-secondary min-h-[38px] px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
                        title="Open QR Verification Page"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#176448]" aria-hidden="true" />
                        <span>Verify</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#D6DFE7] rounded-[8px] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EDF2F6] text-[#465A69]">
                  <tr>
                    <th className="p-3.5 font-semibold">Document Ref</th>
                    <th className="p-3.5 font-semibold">Title</th>
                    <th className="p-3.5 font-semibold">Owner</th>
                    <th className="p-3.5 font-semibold">Expiry Date</th>
                    <th className="p-3.5 font-semibold">Status</th>
                    <th className="p-3.5 font-semibold">Verify</th>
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
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => onVerifyQr(doc.ref, 'REGULATORY_RECORD')}
                          className="erp-btn-secondary min-h-[36px] px-3 py-1 text-xs inline-flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verify QR</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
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
                {!readable ? (
                  <LockKeyhole className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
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
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF2F6] pb-3">
                <h2 className="text-lg font-bold text-[#172B3A]">{activePage.title}</h2>
                {activePage.fields.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActivePopup('PAGE_RECORD')}
                    className="erp-btn-primary inline-flex items-center gap-2"
                  >
                    <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                    <span>Open Entry Form ({activePage.fields.length} Fields)</span>
                  </button>
                )}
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
                          {!policyRes.allowed ? (
                            <LockKeyhole className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {submittedRecordRefs[pageDraftKey] && (
                <div className="pt-3 border-t border-[#EDF2F6] flex flex-wrap items-center justify-between gap-4 bg-[#F6F8FA] p-4 rounded-[8px]">
                  <div className="space-y-1 text-sm">
                    <div className="font-bold text-[#172B3A] inline-flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-[#17446B]" aria-hidden="true" />
                      <span>Last Submitted Record: {submittedRecordRefs[pageDraftKey]}</span>
                    </div>
                    <div className="text-xs text-[#465A69]">
                      QR verification token generated for filled form fields.
                    </div>
                  </div>
                  <QrCodeDisplay
                    docRef={submittedRecordRefs[pageDraftKey]}
                    docType="FILLED_FORM"
                    size={76}
                    showVerifyLink={true}
                    onOpenVerify={onVerifyQr}
                  />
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

      {/* 1. Page Schema Record Auto-Saving Popup Modal */}
      <QuickPopupModal
        open={activePopup === 'PAGE_RECORD' && Boolean(activePage)}
        title={`${activePage?.title || ''} — Entry Form`}
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => void handlePersistPageRecord()}
        submitLabel="Save & Generate QR"
      >
        {activePage && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {activePage.fields.map((fld) => (
                <div key={fld.fieldKey}>
                  <label
                    htmlFor={`popup-fld-${activePage.pageId}-${fld.fieldKey}`}
                    className="block font-semibold text-[#172B3A] mb-1 capitalize"
                  >
                    {fld.label}
                  </label>
                  <input
                    id={`popup-fld-${activePage.pageId}-${fld.fieldKey}`}
                    type={
                      fld.uiTypeHint.includes('decimal') || fld.uiTypeHint.includes('currency')
                        ? 'number'
                        : 'text'
                    }
                    value={pageDraft[fld.fieldKey] || ''}
                    onChange={(e) => {
                      onSaveDraft(pageDraftKey, { ...pageDraft, [fld.fieldKey]: e.target.value });
                      setLastAutoSaveTime('Auto-saved');
                    }}
                    placeholder={friendlyPlaceholder(fld.uiTypeHint)}
                    className="erp-input w-full"
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-[#EDF2F6] pt-3">
              <div className="text-xs text-[#465A69]">
                Draft fields are saved live as you type and bound to a verifiable QR record upon submission.
              </div>
              <QrCodeDisplay
                docRef={submittedRecordRefs[pageDraftKey] || `DRAFT-${activePage.pageId}`}
                docType="FORM_RECORD"
                size={72}
              />
            </div>
          </div>
        )}
      </QuickPopupModal>

      {/* 2. Add Employee Auto-Saving Popup Modal */}
      <QuickPopupModal
        open={activePopup === 'ADD_EMPLOYEE'}
        title="Add New Staff / Crew Member"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => {
          const code = `EMP-${String(employeesList.length + 51).padStart(4, '0')}`;
          const created: EmployeeRecord = {
            code,
            fullName: empDraft.fullName.trim() || 'Nouveau Chauffeur',
            roleTitle: empDraft.roleTitle,
            branchId: empDraft.branchId,
            licenseExpiry: empDraft.licenseExpiry,
            baseSalaryXaf: Number(empDraft.baseSalaryXaf || 280000),
            cnpsRatePct: 4.2,
            status: 'ACTIVE',
          };
          setEmployeesList((prev) => [created, ...prev]);
          setActionFeedback({
            tone: 'success',
            text: `Employee ${created.fullName} (${code}) added to registry.`,
          });
          onRecordAudit({
            eventKey: `AUD-${Date.now().toString().slice(-5)}`,
            actor: `${roleCode.toLowerCase()}.hr`,
            role: roleCode,
            command: 'hr.employee.create',
            decision: 'ALLOW',
            reason: code,
          });
        }}
        submitLabel="Save Employee Record"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="emp-full-name" className="block font-semibold mb-1">Full Name *</label>
            <input
              id="emp-full-name"
              type="text"
              value={empDraft.fullName}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'fullName', e.target.value)}
              placeholder="e.g. Rodrigue Fotso"
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="emp-role-title" className="block font-semibold mb-1">Job Role / Position</label>
            <input
              id="emp-role-title"
              type="text"
              value={empDraft.roleTitle}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'roleTitle', e.target.value)}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="emp-branch" className="block font-semibold mb-1">Assigned Branch</label>
            <select
              id="emp-branch"
              value={empDraft.branchId}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'branchId', e.target.value)}
              className="erp-input w-full"
            >
              {SYNTHETIC_BRANCHES.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="emp-phone" className="block font-semibold mb-1">Mobile Phone</label>
            <input
              id="emp-phone"
              type="tel"
              value={empDraft.phone}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'phone', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="emp-contract" className="block font-semibold mb-1">Contract Type</label>
            <select
              id="emp-contract"
              value={empDraft.contractType}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'contractType', e.target.value)}
              className="erp-input w-full"
            >
              <option value="CDI">CDI — Permanent</option>
              <option value="CDD">CDD — Fixed Term</option>
              <option value="STAGE">Trainee / Internship</option>
            </select>
          </div>
          <div>
            <label htmlFor="emp-license" className="block font-semibold mb-1">License / Certification Expiry</label>
            <input
              id="emp-license"
              type="date"
              value={empDraft.licenseExpiry}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'licenseExpiry', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="emp-salary" className="block font-semibold mb-1">Base Monthly Salary (XAF)</label>
            <input
              id="emp-salary"
              type="number"
              value={empDraft.baseSalaryXaf}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'baseSalaryXaf', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="emp-quals" className="block font-semibold mb-1">Primary Qualification</label>
            <input
              id="emp-quals"
              type="text"
              value={empDraft.qualifications}
              onChange={(e) => updateDraftField('FORM_ADD_EMPLOYEE', empDefaults, 'qualifications', e.target.value)}
              className="erp-input w-full"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 3. Register Coach Auto-Saving Popup */}
      <QuickPopupModal
        open={activePopup === 'ADD_VEHICLE'}
        title="Register Coach / Fleet Vehicle"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => {
          const v: VehicleRecord = {
            plate: vehDraft.plate.toUpperCase(),
            model: vehDraft.model,
            homeBranchId: vehDraft.homeBranchId,
            odometerKm: Number(vehDraft.odometerKm || 0),
            capacitySeats: Number(vehDraft.capacitySeats || 48),
            nextServiceKm: Number(vehDraft.nextServiceKm || 55000),
            safetyStatus: 'CLEARED',
          };
          setVehiclesList((prev) => [v, ...prev]);
          setActionFeedback({ tone: 'success', text: `Coach ${v.plate} registered to fleet.` });
        }}
        submitLabel="Register Coach"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="veh-plate" className="block font-semibold mb-1">Registration Plate *</label>
            <input
              id="veh-plate"
              type="text"
              value={vehDraft.plate}
              onChange={(e) => updateDraftField('FORM_ADD_VEHICLE', vehDefaults, 'plate', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="veh-model" className="block font-semibold mb-1">Make & Model</label>
            <input
              id="veh-model"
              type="text"
              value={vehDraft.model}
              onChange={(e) => updateDraftField('FORM_ADD_VEHICLE', vehDefaults, 'model', e.target.value)}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="veh-odo" className="block font-semibold mb-1">Current Odometer (km)</label>
            <input
              id="veh-odo"
              type="number"
              value={vehDraft.odometerKm}
              onChange={(e) => updateDraftField('FORM_ADD_VEHICLE', vehDefaults, 'odometerKm', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="veh-seats" className="block font-semibold mb-1">Passenger Capacity</label>
            <input
              id="veh-seats"
              type="number"
              value={vehDraft.capacitySeats}
              onChange={(e) => updateDraftField('FORM_ADD_VEHICLE', vehDefaults, 'capacitySeats', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 4. Create Purchase Order Auto-Saving Popup */}
      <QuickPopupModal
        open={activePopup === 'CREATE_PO'}
        title="Create Supplier Purchase Order (Bon de Commande)"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => {
          void executeCommand(
            activePage?.actions[0]?.permission || 'procurement.m28-p01.create',
            `Purchase Order (${poDraft.qty} × ${poDraft.sku} to ${poDraft.vendor})`
          );
          const part = SPARE_PARTS_STOCK.find((s) => s.sku === poDraft.sku) || SPARE_PARTS_STOCK[0];
          const qty = Number(poDraft.qty || 1);
          onOpenDocument({
            kind: 'PURCHASE_ORDER',
            docRef: `PO-2026-${Date.now().toString().slice(-3)}`,
            recipientTitle: poDraft.vendor,
            recipientSubtitle: `Delivery Terminal: ${poDraft.deliveryBranch}`,
            subjectLine: `Official Spare Parts Purchase Order — ${part.name}`,
            issueDate: new Date().toISOString().slice(0, 10),
            validUntilOrPeriod: 'Net 30 Days',
            lineItems: [
              { description: `${part.sku} — ${part.name}`, qty, unitPriceXaf: part.unitCostXaf, totalXaf: qty * part.unitCostXaf },
            ],
            notes: poDraft.notes,
          });
        }}
        submitLabel="Submit & Preview Printable PO"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-po-vendor" className="block font-semibold mb-1">Approved Supplier</label>
            <select
              id="popup-po-vendor"
              value={poDraft.vendor}
              onChange={(e) => updateDraftField('FORM_CREATE_PO', poDefaults, 'vendor', e.target.value)}
              className="erp-input w-full"
            >
              {SYNTHETIC_SUPPLIERS.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="popup-po-sku" className="block font-semibold mb-1">Spare Part / SKU</label>
            <select
              id="popup-po-sku"
              value={poDraft.sku}
              onChange={(e) => updateDraftField('FORM_CREATE_PO', poDefaults, 'sku', e.target.value)}
              className="erp-input w-full"
            >
              {SPARE_PARTS_STOCK.map((item) => (
                <option key={item.sku} value={item.sku}>{item.sku} — {item.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="popup-po-qty" className="block font-semibold mb-1">Quantity</label>
            <input
              id="popup-po-qty"
              type="number"
              min="1"
              value={poDraft.qty}
              onChange={(e) => updateDraftField('FORM_CREATE_PO', poDefaults, 'qty', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-po-notes" className="block font-semibold mb-1">Delivery Notes</label>
            <input
              id="popup-po-notes"
              type="text"
              value={poDraft.notes}
              onChange={(e) => updateDraftField('FORM_CREATE_PO', poDefaults, 'notes', e.target.value)}
              className="erp-input w-full"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 5. Issue Fuel Voucher Auto-Saving Popup */}
      <QuickPopupModal
        open={activePopup === 'FUEL_VOUCHER'}
        title="Issue Diesel Fuel Voucher"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() =>
          void executeCommand(
            activePage?.actions[0]?.permission || 'fuel.m24-p01.issue',
            `Fuel Voucher: ${fuelDraft.liters}L for Coach ${fuelDraft.vehiclePlate}`
          )
        }
        submitLabel="Authorize Fuel Voucher"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-fuel-veh" className="block font-semibold mb-1">Coach Plate</label>
            <select
              id="popup-fuel-veh"
              value={fuelDraft.vehiclePlate}
              onChange={(e) => updateDraftField('FORM_FUEL_VOUCHER', fuelDefaults, 'vehiclePlate', e.target.value)}
              className="erp-input w-full"
            >
              {vehiclesList.map((v) => (
                <option key={v.plate} value={v.plate}>{v.plate} · {v.model}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="popup-fuel-liters" className="block font-semibold mb-1">Diesel Dispensed (Liters)</label>
            <input
              id="popup-fuel-liters"
              type="number"
              value={fuelDraft.liters}
              onChange={(e) => updateDraftField('FORM_FUEL_VOUCHER', fuelDefaults, 'liters', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-fuel-odo" className="block font-semibold mb-1">Pump Odometer (km)</label>
            <input
              id="popup-fuel-odo"
              type="number"
              value={fuelDraft.odometerKm}
              onChange={(e) => updateDraftField('FORM_FUEL_VOUCHER', fuelDefaults, 'odometerKm', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-fuel-station" className="block font-semibold mb-1">Contracted Station</label>
            <input
              id="popup-fuel-station"
              type="text"
              value={fuelDraft.stationName}
              onChange={(e) => updateDraftField('FORM_FUEL_VOUCHER', fuelDefaults, 'stationName', e.target.value)}
              className="erp-input w-full"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 6. Promotional Campaign Popup */}
      <QuickPopupModal
        open={activePopup === 'PROMO_CAMPAIGN'}
        title="Publish Promotional Fare Campaign"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() =>
          void executeCommand(
            activePage?.actions[0]?.permission || 'fares.m09-p02.publish',
            `Published Promo ${promoDraft.code} (${promoDraft.discountPct}%)`
          )
        }
        submitLabel="Publish Campaign"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-promo-code" className="block font-semibold mb-1">Promo Code</label>
            <input
              id="popup-promo-code"
              type="text"
              value={promoDraft.code}
              onChange={(e) => updateDraftField('FORM_PROMO_CAMPAIGN', promoDefaults, 'code', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-promo-pct" className="block font-semibold mb-1">Discount (%)</label>
            <input
              id="popup-promo-pct"
              type="number"
              min="1"
              max="50"
              value={promoDraft.discountPct}
              onChange={(e) => updateDraftField('FORM_PROMO_CAMPAIGN', promoDefaults, 'discountPct', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 7. Corporate Pass Allocation & Quotation / Proforma Popups */}
      <QuickPopupModal
        open={activePopup === 'CORP_ALLOCATION'}
        title="Authorize Corporate Credit / Travel Pass Allocation"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() =>
          void executeCommand(
            activePage?.actions[0]?.permission || 'corporate.m15-p02.allocate-budget',
            `Allocated ${formatXaf(Number(corpDraft.amountXaf || 0), locale)} for ${corpDraft.accountName}`
          )
        }
        submitLabel="Authorize Allocation"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-corp-acct" className="block font-semibold mb-1">Corporate Client</label>
            <select
              id="popup-corp-acct"
              value={corpDraft.accountName}
              onChange={(e) => updateDraftField('FORM_CORP_ALLOCATION', corpDefaults, 'accountName', e.target.value)}
              className="erp-input w-full"
            >
              {SYNTHETIC_CORPORATE_CLIENTS.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="popup-corp-amt" className="block font-semibold mb-1">Credit Allocation (XAF)</label>
            <input
              id="popup-corp-amt"
              type="number"
              value={corpDraft.amountXaf}
              onChange={(e) => updateDraftField('FORM_CORP_ALLOCATION', corpDefaults, 'amountXaf', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
        </div>
      </QuickPopupModal>

      <QuickPopupModal
        open={activePopup === 'QUOTATION_PROFORMA'}
        title="Generate Quotation or Proforma Invoice"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => {
          const qty = Number(quoteDraft.qty || 1);
          const unit = Number(quoteDraft.unitPriceXaf || 15000);
          const isProforma = quoteDraft.docKind === 'PROFORMA_INVOICE';
          onOpenDocument({
            kind: isProforma ? 'PROFORMA_INVOICE' : 'QUOTATION',
            docRef: `${isProforma ? 'PRO' : 'QUO'}-2026-${Date.now().toString().slice(-4)}`,
            recipientTitle: quoteDraft.recipient,
            subjectLine: quoteDraft.subject,
            issueDate: new Date().toISOString().slice(0, 10),
            validUntilOrPeriod: isProforma ? 'Net 15 Days' : 'Valid 30 Days',
            lineItems: [
              { description: quoteDraft.description, qty, unitPriceXaf: unit, totalXaf: qty * unit },
            ],
            notes: 'Official QR-authenticated commercial document.',
          });
        }}
        submitLabel="Generate Printable Document"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-q-kind" className="block font-semibold mb-1">Document Type</label>
            <select
              id="popup-q-kind"
              value={quoteDraft.docKind}
              onChange={(e) => updateDraftField('FORM_QUOTATION_PROFORMA', quoteDefaults, 'docKind', e.target.value)}
              className="erp-input w-full"
            >
              <option value="QUOTATION">Commercial Quotation (Devis)</option>
              <option value="PROFORMA_INVOICE">Proforma Invoice</option>
            </select>
          </div>
          <div>
            <label htmlFor="popup-q-client" className="block font-semibold mb-1">Client / Recipient</label>
            <input
              id="popup-q-client"
              type="text"
              value={quoteDraft.recipient}
              onChange={(e) => updateDraftField('FORM_QUOTATION_PROFORMA', quoteDefaults, 'recipient', e.target.value)}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="popup-q-qty" className="block font-semibold mb-1">Quantity / Seats</label>
            <input
              id="popup-q-qty"
              type="number"
              value={quoteDraft.qty}
              onChange={(e) => updateDraftField('FORM_QUOTATION_PROFORMA', quoteDefaults, 'qty', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-q-unit" className="block font-semibold mb-1">Unit Price (XAF)</label>
            <input
              id="popup-q-unit"
              type="number"
              value={quoteDraft.unitPriceXaf}
              onChange={(e) => updateDraftField('FORM_QUOTATION_PROFORMA', quoteDefaults, 'unitPriceXaf', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 8. Expense Advance & Project Charter Popups */}
      <QuickPopupModal
        open={activePopup === 'EXPENSE_CLAIM'}
        title="Submit Expense Advance or Reimbursement"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() =>
          void executeCommand(
            activePage?.actions[0]?.permission || 'expenses.m35-p01.submit',
            `Expense: ${expenseDraft.description} (${formatXaf(Number(expenseDraft.amountXaf || 0), locale)})`
          )
        }
        submitLabel="Submit for Approval"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label htmlFor="popup-exp-desc" className="block font-semibold mb-1">Description</label>
            <input
              id="popup-exp-desc"
              type="text"
              value={expenseDraft.description}
              onChange={(e) => updateDraftField('FORM_EXPENSE_CLAIM', expenseDefaults, 'description', e.target.value)}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="popup-exp-amt" className="block font-semibold mb-1">Amount (XAF)</label>
            <input
              id="popup-exp-amt"
              type="number"
              value={expenseDraft.amountXaf}
              onChange={(e) => updateDraftField('FORM_EXPENSE_CLAIM', expenseDefaults, 'amountXaf', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
        </div>
      </QuickPopupModal>

      <QuickPopupModal
        open={activePopup === 'PROJECT_CHARTER'}
        title="Create Capital Project Charter"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() => {
          const budget = Number(charterDraft.budgetXaf || 1000000);
          onOpenDocument({
            kind: 'PROJECT_CHARTER',
            docRef: `PRJ-2026-${Date.now().toString().slice(-3)}`,
            recipientTitle: charterDraft.projectName,
            subjectLine: `Capital Project Charter & Expenditure Authorization (${charterDraft.period})`,
            issueDate: new Date().toISOString().slice(0, 10),
            validUntilOrPeriod: charterDraft.period,
            lineItems: [
              { description: 'Authorized Capital Expenditure Envelope', qty: 1, unitPriceXaf: budget, totalXaf: budget },
            ],
            notes: 'Subject to branch inspection and Finance Manager milestone clearance.',
          });
        }}
        submitLabel="Create & Print Charter"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="sm:col-span-2">
            <label htmlFor="popup-prj-name" className="block font-semibold mb-1">Project Title</label>
            <input
              id="popup-prj-name"
              type="text"
              value={charterDraft.projectName}
              onChange={(e) => updateDraftField('FORM_PROJECT_CHARTER', charterDefaults, 'projectName', e.target.value)}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="popup-prj-budget" className="block font-semibold mb-1">Allocated Budget (XAF)</label>
            <input
              id="popup-prj-budget"
              type="number"
              value={charterDraft.budgetXaf}
              onChange={(e) => updateDraftField('FORM_PROJECT_CHARTER', charterDefaults, 'budgetXaf', e.target.value)}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="popup-prj-period" className="block font-semibold mb-1">Execution Window</label>
            <input
              id="popup-prj-period"
              type="text"
              value={charterDraft.period}
              onChange={(e) => updateDraftField('FORM_PROJECT_CHARTER', charterDefaults, 'period', e.target.value)}
              className="erp-input w-full"
            />
          </div>
        </div>
      </QuickPopupModal>

      {/* 9. Safety & Support Case Update Popup */}
      <QuickPopupModal
        open={activePopup === 'SAFETY_UPDATE'}
        title="Record Case or Safety Inspection Update"
        locale={locale}
        autoSaveLabel={lastAutoSaveTime || 'Auto-save enabled'}
        onClose={() => setActivePopup(null)}
        onSubmit={() =>
          void executeCommand(
            activePage?.actions[0]?.permission || 'support.m41-p02.resolve',
            `Case ${safetyDraft.caseRef} Updated`,
            safetyDraft.note || 'Reviewed'
          )
        }
        submitLabel="Submit Resolution Update"
      >
        <div className="space-y-3 text-sm">
          <div>
            <label htmlFor="popup-case-ref" className="block font-semibold mb-1">Case Reference</label>
            <select
              id="popup-case-ref"
              value={safetyDraft.caseRef}
              onChange={(e) => updateDraftField('FORM_SAFETY_UPDATE', safetyDefaults, 'caseRef', e.target.value)}
              className="erp-input w-full"
            >
              {SYNTHETIC_SUPPORT_CASES.map((cs) => (
                <option key={cs.caseId} value={cs.caseId}>{cs.caseId} — {cs.category}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="popup-case-note" className="block font-semibold mb-1">Inspection / Resolution Summary</label>
            <textarea
              id="popup-case-note"
              rows={3}
              value={safetyDraft.note}
              onChange={(e) => updateDraftField('FORM_SAFETY_UPDATE', safetyDefaults, 'note', e.target.value)}
              className="erp-input w-full"
              placeholder="Enter inspection findings or customer resolution..."
            />
          </div>
        </div>
      </QuickPopupModal>

      <Entity360Modal
        target={entity360Target}
        roleCode={roleCode}
        locale={locale}
        onClose={() => setEntity360Target(null)}
        onOpenDocument={onOpenDocument}
      />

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
