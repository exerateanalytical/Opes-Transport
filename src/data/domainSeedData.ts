export interface BranchRecord {
  id: string;
  code: string;
  name: string;
  city: string;
  type: 'TERMINAL' | 'DEPOT' | 'COUNTER' | 'HQ';
  status: 'ACTIVE' | 'MAINTENANCE';
  activeCounters: number;
  hours: string;
}

export interface TripRecord {
  id: string;
  tripCode: string;
  originBranchId: string;
  originCity: string;
  destCity: string;
  departureIso: string;
  vehiclePlate: string;
  driverName: string;
  conductorName: string;
  fareXaf: number;
  totalSeats: number;
  occupiedSeats: string[];
  heldSeats: string[];
  blockedSeats: string[];
  distanceKm: number;
  fuelLitersEst: number;
  dispatchState: 'SCHEDULED' | 'BOARDING' | 'READY_FOR_RELEASE' | 'DEPARTED';
  safetyCleared: boolean;
}

export interface WorkflowTaskItem {
  id: string;
  title: string;
  ownerModule: string;
  subjectRef: string;
  assignedRole: string;
  branchId: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: 'OPEN' | 'CLAIMED' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  makerId: string;
  makerName: string;
  amountXaf?: number;
  version: number;
  dueIso: string;
}

export interface ParcelRecord {
  waybill: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  originBranchId: string;
  destCity: string;
  weightKg: number;
  feeXaf: number;
  status: 'ACCEPTED' | 'WAREHOUSE_STAGED' | 'IN_TRANSIT' | 'READY_FOR_PICKUP' | 'DELIVERED';
}

export interface EmployeeRecord {
  code: string;
  fullName: string;
  roleTitle: string;
  branchId: string;
  licenseExpiry: string;
  baseSalaryXaf: number;
  cnpsRatePct: number;
  status: 'ACTIVE' | 'ON_LEAVE' | 'CERT_EXPIRING';
}

export interface SyscohadaAccount {
  code: string;
  name: string;
  accountClass: 'ASSET' | 'LIABILITY' | 'REVENUE' | 'EXPENSE';
  debitTotalXaf: number;
  creditTotalXaf: number;
  status: 'ACTIVE' | 'DRAFT_PENDING_APPROVAL';
}

export interface VehicleRecord {
  plate: string;
  model: string;
  homeBranchId: string;
  odometerKm: number;
  capacitySeats: number;
  nextServiceKm: number;
  safetyStatus: 'CLEARED' | 'WORKSHOP_HOLD' | 'INSPECTION_DUE';
}

export interface WorkOrderRecord {
  id: string;
  vehiclePlate: string;
  branchId: string;
  summary: string;
  assignedMechanic: string;
  makerId: string;
  partsCostXaf: number;
  status: 'IN_PROGRESS' | 'AWAITING_INDEPENDENT_RELEASE' | 'RELEASED';
}

export interface CorridorFareRecord {
  corridorCode: string;
  origin: string;
  destination: string;
  distanceKm: number;
  standardFareXaf: number;
  vipFareXaf: number;
  dailyDepartures: number;
  status: 'PUBLISHED' | 'DRAFT';
}

export interface SupportCaseRecord {
  caseId: string;
  branchId: string;
  customerMask: string;
  category: string;
  subjectRef: string;
  status: 'OPEN' | 'IN_REVIEW' | 'ESCALATED' | 'RESOLVED';
  slaHoursRemaining: number;
}

export interface AuditChainEntry {
  seq: number;
  eventKey: string;
  actor: string;
  role: string;
  command: string;
  decision: 'ALLOW' | 'DENY';
  reason: string;
  digest: string;
  timestampIso: string;
}

export const SYNTHETIC_BRANCHES: BranchRecord[] = [
  { id: 'YAO-MVA', code: 'YAO-MVA', name: 'Yaoundé Mvan Terminal', city: 'Yaoundé', type: 'TERMINAL', status: 'ACTIVE', activeCounters: 8, hours: '04:30 – 22:30' },
  { id: 'DLA-AKW', code: 'DLA-AKW', name: 'Douala Akwa Hub', city: 'Douala', type: 'TERMINAL', status: 'ACTIVE', activeCounters: 6, hours: '04:30 – 22:30' },
  { id: 'BAF-CEN', code: 'BAF-CEN', name: 'Bafoussam Central Depot', city: 'Bafoussam', type: 'DEPOT', status: 'ACTIVE', activeCounters: 4, hours: '05:00 – 20:00' },
  { id: 'GRA-NTH', code: 'GRA-NTH', name: 'Garoua North Station', city: 'Garoua', type: 'TERMINAL', status: 'ACTIVE', activeCounters: 3, hours: '05:30 – 19:30' },
  { id: 'KBI-PRT', code: 'KBI-PRT', name: 'Kribi Coastal Counter', city: 'Kribi', type: 'COUNTER', status: 'ACTIVE', activeCounters: 2, hours: '06:00 – 19:00' },
];

export const SYNTHETIC_TRIPS: TripRecord[] = [
  {
    id: 'TRP-YAO-DLA-0800',
    tripCode: 'CM-104-VIP',
    originBranchId: 'YAO-MVA',
    originCity: 'Yaoundé Mvan',
    destCity: 'Douala Akwa',
    departureIso: '2026-12-03T08:00:00+01:00',
    vehiclePlate: 'CE-482-KT',
    driverName: 'Samuel Eto\'o Ndong (DEMO)',
    conductorName: 'Brice Mvondo (DEMO)',
    fareXaf: 7500,
    totalSeats: 48,
    occupiedSeats: ['01A', '01B', '02A', '03C', '04D', '06A', '06B', '08C', '09A', '10B'],
    heldSeats: ['05A'],
    blockedSeats: ['12D'],
    distanceKm: 245,
    fuelLitersEst: 78.4,
    dispatchState: 'BOARDING',
    safetyCleared: true,
  },
  {
    id: 'TRP-DLA-BAF-1030',
    tripCode: 'CM-209-EXP',
    originBranchId: 'DLA-AKW',
    originCity: 'Douala Akwa',
    destCity: 'Bafoussam Central',
    departureIso: '2026-12-03T10:30:00+01:00',
    vehiclePlate: 'LT-914-AB',
    driverName: 'Alain Kamga (DEMO)',
    conductorName: 'Joel Tchoupo (DEMO)',
    fareXaf: 5500,
    totalSeats: 56,
    occupiedSeats: ['01A', '02B', '03A', '04C'],
    heldSeats: [],
    blockedSeats: [],
    distanceKm: 270,
    fuelLitersEst: 88.0,
    dispatchState: 'READY_FOR_RELEASE',
    safetyCleared: false,
  },
  {
    id: 'TRP-YAO-KBI-1300',
    tripCode: 'CM-312-STD',
    originBranchId: 'YAO-MVA',
    originCity: 'Yaoundé Mvan',
    destCity: 'Kribi Coastal',
    departureIso: '2026-12-03T13:00:00+01:00',
    vehiclePlate: 'CE-719-MX',
    driverName: 'Olivier Ndi (DEMO)',
    conductorName: 'Patrice Abega (DEMO)',
    fareXaf: 6000,
    totalSeats: 48,
    occupiedSeats: ['02A', '02B', '05C'],
    heldSeats: ['03B'],
    blockedSeats: [],
    distanceKm: 280,
    fuelLitersEst: 91.5,
    dispatchState: 'SCHEDULED',
    safetyCleared: true,
  },
];

export const SYNTHETIC_TASKS: WorkflowTaskItem[] = [
  {
    id: 'TSK-1001',
    title: 'Approve Branch Cash Drawer Variance (+12,500 XAF)',
    ownerModule: 'M33',
    subjectRef: 'SHIFT-YAO-2026-1203',
    assignedRole: 'BRANCH_MANAGER',
    branchId: 'YAO-MVA',
    priority: 'HIGH',
    status: 'PENDING_APPROVAL',
    makerId: 'USER-CASHIER-01',
    makerName: 'Amina Bello (CASHIER)',
    amountXaf: 12500,
    version: 1,
    dueIso: '2026-12-03T18:00:00+01:00',
  },
  {
    id: 'TSK-1002',
    title: 'Independent Safety Release for Coach LT-914-AB',
    ownerModule: 'M22',
    subjectRef: 'TRP-DLA-BAF-1030',
    assignedRole: 'SAFETY_OFFICER',
    branchId: 'DLA-AKW',
    priority: 'CRITICAL',
    status: 'OPEN',
    makerId: 'USER-MECHANIC-03',
    makerName: 'Jean-Paul Talla (MECHANIC)',
    version: 2,
    dueIso: '2026-12-03T10:00:00+01:00',
  },
  {
    id: 'TSK-1003',
    title: 'Approve SYSCOHADA Period Close Journal #GL-2026-11',
    ownerModule: 'M32',
    subjectRef: 'JRN-2026-11-CLOSE',
    assignedRole: 'FINANCE_MANAGER',
    branchId: 'YAO-MVA',
    priority: 'HIGH',
    status: 'PENDING_APPROVAL',
    makerId: 'USER-ACCT-01',
    makerName: 'Claudine Atangana (ACCOUNTANT)',
    amountXaf: 18450000,
    version: 1,
    dueIso: '2026-12-04T12:00:00+01:00',
  },
  {
    id: 'TSK-1004',
    title: 'Verify Customer Refund Request (PNR-7741-CM)',
    ownerModule: 'M08',
    subjectRef: 'REF-7741-CM',
    assignedRole: 'CUSTOMER_SUPPORT',
    branchId: 'YAO-MVA',
    priority: 'NORMAL',
    status: 'OPEN',
    makerId: 'USER-CASHIER-01',
    makerName: 'Amina Bello (CASHIER)',
    amountXaf: 7500,
    version: 1,
    dueIso: '2026-12-03T16:30:00+01:00',
  },
];

export const SYNTHETIC_PARCELS: ParcelRecord[] = [
  { waybill: 'WB-YAO-88412', senderName: 'Etienne Mballa', senderPhone: '+237 677 11 22 33', recipientName: 'Grace Foncha', recipientPhone: '+237 699 44 55 66', originBranchId: 'YAO-MVA', destCity: 'Douala Akwa', weightKg: 14.5, feeXaf: 4500, status: 'IN_TRANSIT' },
  { waybill: 'WB-DLA-90115', senderName: 'Société AgroCam', senderPhone: '+237 691 88 77 66', recipientName: 'Nadine Tchoumba', recipientPhone: '+237 655 22 11 00', originBranchId: 'DLA-AKW', destCity: 'Bafoussam Central', weightKg: 32.0, feeXaf: 9500, status: 'WAREHOUSE_STAGED' },
  { waybill: 'WB-YAO-88499', senderName: 'Hervé Nkoa', senderPhone: '+237 670 33 44 55', recipientName: 'Céline Biyong', recipientPhone: '+237 680 99 88 77', originBranchId: 'YAO-MVA', destCity: 'Kribi Coastal', weightKg: 5.2, feeXaf: 2500, status: 'READY_FOR_PICKUP' },
];

export const SYNTHETIC_EMPLOYEES: EmployeeRecord[] = [
  { code: 'EMP-0012', fullName: 'Samuel Eto\'o Ndong (DEMO)', roleTitle: 'Senior Coach Driver', branchId: 'YAO-MVA', licenseExpiry: '2027-08-15', baseSalaryXaf: 385000, cnpsRatePct: 4.2, status: 'ACTIVE' },
  { code: 'EMP-0024', fullName: 'Amina Bello (DEMO)', roleTitle: 'Senior Counter Cashier', branchId: 'YAO-MVA', licenseExpiry: 'N/A', baseSalaryXaf: 245000, cnpsRatePct: 4.2, status: 'ACTIVE' },
  { code: 'EMP-0039', fullName: 'Alain Kamga (DEMO)', roleTitle: 'Interurban Driver', branchId: 'DLA-AKW', licenseExpiry: '2026-12-20', baseSalaryXaf: 340000, cnpsRatePct: 4.2, status: 'CERT_EXPIRING' },
  { code: 'EMP-0045', fullName: 'Jean-Paul Talla (DEMO)', roleTitle: 'Lead Diesel Mechanic', branchId: 'DLA-AKW', licenseExpiry: 'N/A', baseSalaryXaf: 310000, cnpsRatePct: 4.2, status: 'ACTIVE' },
];

export const SYNTHETIC_SYSCOHADA_ACCOUNTS: SyscohadaAccount[] = [
  { code: '571100', name: 'Caisse Agence Centrale XAF', accountClass: 'ASSET', debitTotalXaf: 4250000, creditTotalXaf: 1800000, status: 'ACTIVE' },
  { code: '521100', name: 'Banque Locale CEMAC XAF', accountClass: 'ASSET', debitTotalXaf: 24800000, creditTotalXaf: 9400000, status: 'ACTIVE' },
  { code: '471100', name: 'Attente Mobile Money (MTN/OM Clearing)', accountClass: 'ASSET', debitTotalXaf: 3150000, creditTotalXaf: 2950000, status: 'ACTIVE' },
  { code: '477100', name: 'Produits constatés d\'avance (Unearned)', accountClass: 'LIABILITY', debitTotalXaf: 1920000, creditTotalXaf: 2780000, status: 'ACTIVE' },
  { code: '706100', name: 'Ventes Billetterie Passagers', accountClass: 'REVENUE', debitTotalXaf: 0, creditTotalXaf: 18450000, status: 'ACTIVE' },
  { code: '604200', name: 'Achats Carburant & Lubrifiants', accountClass: 'EXPENSE', debitTotalXaf: 6120000, creditTotalXaf: 0, status: 'ACTIVE' },
  { code: '624100', name: 'Entretien & Pneumatiques', accountClass: 'EXPENSE', debitTotalXaf: 2340000, creditTotalXaf: 0, status: 'DRAFT_PENDING_APPROVAL' },
];

export const SYNTHETIC_VEHICLES: VehicleRecord[] = [
  { plate: 'CE-482-KT', model: 'Yutong ZK6122H9 (48 Seats)', homeBranchId: 'YAO-MVA', odometerKm: 142850, capacitySeats: 48, nextServiceKm: 150000, safetyStatus: 'CLEARED' },
  { plate: 'LT-914-AB', model: 'Mercedes-Benz Travego (56 Seats)', homeBranchId: 'DLA-AKW', odometerKm: 218400, capacitySeats: 56, nextServiceKm: 218500, safetyStatus: 'WORKSHOP_HOLD' },
  { plate: 'CE-719-MX', model: 'King Long XMQ6127 (48 Seats)', homeBranchId: 'YAO-MVA', odometerKm: 98310, capacitySeats: 48, nextServiceKm: 105000, safetyStatus: 'CLEARED' },
  { plate: 'OU-305-CD', model: 'Toyota Coaster Express (30 Seats)', homeBranchId: 'BAF-CEN', odometerKm: 164200, capacitySeats: 30, nextServiceKm: 165000, safetyStatus: 'INSPECTION_DUE' },
];

export const SYNTHETIC_WORK_ORDERS: WorkOrderRecord[] = [
  {
    id: 'WO-2026-412',
    vehiclePlate: 'LT-914-AB',
    branchId: 'DLA-AKW',
    summary: 'Rear air-brake actuator replacement & ABS sensor calibration',
    assignedMechanic: 'Jean-Paul Talla (MECHANIC)',
    makerId: 'USER-MECHANIC-03',
    partsCostXaf: 185000,
    status: 'AWAITING_INDEPENDENT_RELEASE',
  },
  {
    id: 'WO-2026-419',
    vehiclePlate: 'OU-305-CD',
    branchId: 'BAF-CEN',
    summary: '165,000 km scheduled preventive oil & fuel-filter service',
    assignedMechanic: 'Workshop Team Bafoussam',
    makerId: 'USER-MECHANIC-07',
    partsCostXaf: 68000,
    status: 'IN_PROGRESS',
  },
];

export const SYNTHETIC_CORRIDORS: CorridorFareRecord[] = [
  { corridorCode: 'YAO-DLA', origin: 'Yaoundé Mvan', destination: 'Douala Akwa', distanceKm: 245, standardFareXaf: 5000, vipFareXaf: 7500, dailyDepartures: 12, status: 'PUBLISHED' },
  { corridorCode: 'DLA-BAF', origin: 'Douala Akwa', destination: 'Bafoussam Central', distanceKm: 270, standardFareXaf: 4500, vipFareXaf: 5500, dailyDepartures: 8, status: 'PUBLISHED' },
  { corridorCode: 'YAO-KBI', origin: 'Yaoundé Mvan', destination: 'Kribi Coastal', distanceKm: 280, standardFareXaf: 5000, vipFareXaf: 6000, dailyDepartures: 5, status: 'PUBLISHED' },
  { corridorCode: 'YAO-GRA', origin: 'Yaoundé Mvan', destination: 'Garoua North', distanceKm: 980, standardFareXaf: 16500, vipFareXaf: 22000, dailyDepartures: 2, status: 'PUBLISHED' },
];

export const SYNTHETIC_SUPPORT_CASES: SupportCaseRecord[] = [
  { caseId: 'CS-2026-109', branchId: 'YAO-MVA', customerMask: '+2376****81', category: 'REFUND_DISPUTE', subjectRef: 'PNR-7741-CM', status: 'IN_REVIEW', slaHoursRemaining: 4 },
  { caseId: 'CS-2026-114', branchId: 'DLA-AKW', customerMask: '+2376****00', category: 'PARCEL_DELAY', subjectRef: 'WB-DLA-90115', status: 'OPEN', slaHoursRemaining: 8 },
];

export const INITIAL_AUDIT_CHAIN: AuditChainEntry[] = [
  {
    seq: 1,
    eventKey: 'AUD-1001',
    actor: 'dispatch.yao',
    role: 'DISPATCHER',
    command: 'routes.m03-p03.suspend',
    decision: 'DENY',
    reason: 'WITHHELD_BY_SUPPLEMENT',
    digest: '8a4f2c901b7e4d3a19e2c11f8492a003',
    timestampIso: '2026-12-03T07:14:22+01:00',
  },
  {
    seq: 2,
    eventKey: 'AUD-1002',
    actor: 'cashier.yao',
    role: 'CASHIER',
    command: 'cash.m33-p01.open',
    decision: 'ALLOW',
    reason: 'OPEN_SHIFT_VERIFIED',
    digest: '3c9e71b4d8a2051f6e33a44b91c07219',
    timestampIso: '2026-12-03T07:30:05+01:00',
  },
];
