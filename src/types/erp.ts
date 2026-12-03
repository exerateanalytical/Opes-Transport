/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 
  | 'ADMIN' 
  | 'AGENCY_MANAGER' 
  | 'TICKET_AGENT' 
  | 'DISPATCHER' 
  | 'MAINTENANCE_MANAGER' 
  | 'FINANCE_OFFICER' 
  | 'DRIVER_CREW' 
  | 'CUSTOMER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId: string;
  branchName: string;
  avatarUrl?: string;
}

export type BoundedContext = 
  | 'organization_identity' 
  | 'transport_supply' 
  | 'commerce' 
  | 'logistics' 
  | 'resources' 
  | 'finance' 
  | 'governance_reporting';

export interface ErpModule {
  id: string; // e.g. "M01", "M07"
  code: string;
  name: string;
  context: BoundedContext;
  description: string;
  iconName: string;
  path: string;
  status: 'IMPLEMENTED' | 'TESTED' | 'CONFIGURING';
  keyFeatures: string[];
}

export interface BranchTerminal {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  managerName: string;
  activeCounters: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  fleetNumber: string;
  model: string;
  capacity: number;
  type: 'VIP_COACH' | 'STANDARD_BUS' | 'MINIBUS' | 'CARGO_TRUCK';
  currentBranchId: string;
  status: 'AVAILABLE' | 'IN_TRANSIT' | 'MAINTENANCE' | 'INSPECTION_DUE';
  mileage: number;
  fuelLevelPercent: number;
  lastServiceDate: string;
}

export interface RouteTrip {
  id: string;
  routeCode: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  vehicleId: string;
  driverName: string;
  priceCFA: number;
  totalSeats: number;
  bookedSeats: number;
  status: 'SCHEDULED' | 'BOARDING' | 'DEPARTED' | 'ARRIVED' | 'CANCELLED';
}

export interface TicketBooking {
  id: string;
  pnr: string;
  passengerName: string;
  passengerPhone: string;
  tripId: string;
  routeSummary: string;
  seatNumber: string;
  amountPaid: number;
  paymentMethod: 'MOBILE_MONEY' | 'CREDIT_CARD' | 'CASH' | 'TRAVEL_CARD';
  status: 'CONFIRMED' | 'BOARDED' | 'CANCELLED' | 'REFUNDED';
  bookingDate: string;
  issuedByBranch: string;
}

export interface ParcelWaybill {
  id: string;
  waybillNumber: string;
  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  originBranch: string;
  destinationBranch: string;
  weightKg: number;
  declaredValueCFA: number;
  shippingFeeCFA: number;
  status: 'RECEIVED_AT_HUB' | 'IN_TRANSIT' | 'READY_FOR_PICKUP' | 'DELIVERED';
  createdAt: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  vehicleRegistration: string;
  serviceType: 'PREVENTIVE' | 'CORRECTIVE' | 'INSPECTION' | 'TIRE_REPLACEMENT';
  reportedDate: string;
  technician: string;
  costCFA: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  notes: string;
}

export interface FinancialTransaction {
  id: string;
  referenceNumber: string;
  accountCode: string;
  accountName: string;
  type: 'REVENUE' | 'EXPENSE' | 'TRANSFER';
  amountCFA: number;
  branchId: string;
  date: string;
  description: string;
  status: 'POSTED' | 'RECONCILED' | 'PENDING';
}
