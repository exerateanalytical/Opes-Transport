/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErpModule, BranchTerminal, Vehicle, RouteTrip, TicketBooking, ParcelWaybill, MaintenanceRecord, FinancialTransaction, UserProfile } from '../types/erp';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'USR-001',
    name: 'Jean-Baptiste Mbah',
    email: 'admin@transporterp.cm',
    role: 'ADMIN',
    branchId: 'BRN-01',
    branchName: 'Yaoundé Central Terminal',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'USR-002',
    name: 'Marie-Claire Ngo',
    email: 'manager.dla@transporterp.cm',
    role: 'AGENCY_MANAGER',
    branchId: 'BRN-02',
    branchName: 'Douala Akwa Agency',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'USR-003',
    name: 'Samuel Etoing',
    email: 'agent.pos@transporterp.cm',
    role: 'TICKET_AGENT',
    branchId: 'BRN-01',
    branchName: 'Yaoundé Central Terminal',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'USR-004',
    name: 'Patrice Fometio',
    email: 'dispatch@transporterp.cm',
    role: 'DISPATCHER',
    branchId: 'BRN-01',
    branchName: 'Yaoundé Central Terminal',
  },
  {
    id: 'USR-005',
    name: 'Alain Tientcheu',
    email: 'workshop@transporterp.cm',
    role: 'MAINTENANCE_MANAGER',
    branchId: 'BRN-03',
    branchName: 'Bafoussam Depot Workshop',
  },
  {
    id: 'USR-006',
    name: 'Chantal Biya-Mefo',
    email: 'finance@transporterp.cm',
    role: 'FINANCE_OFFICER',
    branchId: 'BRN-01',
    branchName: 'Yaoundé Central Terminal',
  }
];

export const ERP_MODULES: ErpModule[] = [
  // Organization & Identity
  { id: 'M01', code: 'M01', name: 'Company Profile & Setup', context: 'organization_identity', description: 'Legal entity setup, regional tax authorities, and core operating parameters.', iconName: 'Building2', path: '/modules/m01', status: 'IMPLEMENTED', keyFeatures: ['Legal Entity', 'Tax Configuration', 'Operating Currencies'] },
  { id: 'M02', code: 'M02', name: 'Branch & Terminal Management', context: 'organization_identity', description: 'Management of depots, bus stations, ticketing counters, and regional hubs.', iconName: 'MapPin', path: '/modules/m02', status: 'IMPLEMENTED', keyFeatures: ['Terminal Hierarchy', 'Counter Allocation', 'Operating Hours'] },
  { id: 'M12', code: 'M12', name: 'Role-Based Access Control & Audit', context: 'organization_identity', description: 'Granular permissions, officer clearances, and immutable security audit logs.', iconName: 'ShieldCheck', path: '/modules/m12', status: 'IMPLEMENTED', keyFeatures: ['Role Matrix', 'Activity Log', 'Session Security'] },
  { id: 'M29', code: 'M29', name: 'Employee HR & Personnel', context: 'organization_identity', description: 'Driver licensing, conductor records, staff directory, and certifications.', iconName: 'Users', path: '/modules/m29', status: 'IMPLEMENTED', keyFeatures: ['Driver Licenses', 'Certifications', 'Staff Directory'] },
  { id: 'M45', code: 'M45', name: 'System Settings & Integrations', context: 'organization_identity', description: 'External API gateways, notification channels, backup policies, and system parameters.', iconName: 'Settings', path: '/modules/m45', status: 'IMPLEMENTED', keyFeatures: ['SMS & Email Gateways', 'Backup Schedules', 'API Keys'] },

  // Transport Supply
  { id: 'M03', code: 'M03', name: 'Route Network & Geography', context: 'transport_supply', description: 'Interurban corridors, intermediate stops, distance matrix, and toll waypoints.', iconName: 'GitBranch', path: '/modules/m03', status: 'IMPLEMENTED', keyFeatures: ['Route Mapping', 'Stop Sequencing', 'Corridor Speeds'] },
  { id: 'M04', code: 'M04', name: 'Tariff & Fare Engine', context: 'transport_supply', description: 'Distance-based pricing, peak multipliers, luggage surcharges, and promotional discounts.', iconName: 'Calculator', path: '/modules/m04', status: 'IMPLEMENTED', keyFeatures: ['Base Rate Matrix', 'Surge Pricing', 'Luggage Rules'] },
  { id: 'M05', code: 'M05', name: 'Fleet & Vehicle Management', context: 'transport_supply', description: 'Bus registry, seating configurations, vehicle specs, and acquisition records.', iconName: 'Bus', path: '/modules/m05', status: 'IMPLEMENTED', keyFeatures: ['Vehicle Inventory', 'Seat Layout Builder', 'Insurance Tracking'] },
  { id: 'M06', code: 'M06', name: 'Crew Rostering & Scheduling', context: 'transport_supply', description: 'Driver and conductor shift scheduling, rest hour compliance, and duty assignment.', iconName: 'CalendarRange', path: '/modules/m06', status: 'IMPLEMENTED', keyFeatures: ['Shift Rotations', 'Rest Compliance', 'Crew Assignment'] },
  { id: 'M21', code: 'M21', name: 'Station Operations & Gates', context: 'transport_supply', description: 'Platform allocation, boarding gate control, departure boards, and announcements.', iconName: 'DoorOpen', path: '/modules/m21', status: 'IMPLEMENTED', keyFeatures: ['Gate Management', 'Passenger Queues', 'Live Departure Board'] },
  { id: 'M22', code: 'M22', name: 'Dispatch & Manifest Control', context: 'transport_supply', description: 'Pre-departure checklist, weighbridge verification, and official manifest generation.', iconName: 'ClipboardList', path: '/modules/m22', status: 'IMPLEMENTED', keyFeatures: ['Manifest Sign-off', 'Passenger Count', 'Authority Clearance'] },
  { id: 'M23', code: 'M23', name: 'Trip Execution & Tracking', context: 'transport_supply', description: 'En-route monitoring, incident logging, milestone checks, and arrival confirmation.', iconName: 'Navigation', path: '/modules/m23', status: 'IMPLEMENTED', keyFeatures: ['En-route Status', 'Delay Alerts', 'Milestone Logging'] },
  { id: 'M25', code: 'M25', name: 'GPS Tracking & Telematics', context: 'transport_supply', description: 'Real-time vehicle location, speed monitoring, geofencing, and driver behavior alerts.', iconName: 'Radio', path: '/modules/m25', status: 'IMPLEMENTED', keyFeatures: ['Live Map', 'Speed Alerts', 'Geofence Breaches'] },
  { id: 'M26', code: 'M26', name: 'Incident & Safety Management', context: 'transport_supply', description: 'Accident reporting, breakdown response, insurance claims, and safety audits.', iconName: 'AlertTriangle', path: '/modules/m26', status: 'IMPLEMENTED', keyFeatures: ['Incident Log', 'Emergency Dispatch', 'Insurance Claims'] },
  { id: 'M39', code: 'M39', name: 'Vehicle Inspection & Roadworthiness', context: 'transport_supply', description: 'Mandatory pre-trip inspections, brake tests, lighting checks, and compliance stickers.', iconName: 'CheckSquare', path: '/modules/m39', status: 'IMPLEMENTED', keyFeatures: ['Pre-Trip Checklist', 'Defect Tagging', 'Sticker Expiry'] },
  { id: 'M40', code: 'M40', name: 'Route Profitability Analytics', context: 'transport_supply', description: 'Revenue per kilometer, fuel consumption per route, and underperforming schedule review.', iconName: 'TrendingUp', path: '/modules/m40', status: 'IMPLEMENTED', keyFeatures: ['RPK Analysis', 'Fuel Cost per Route', 'Schedule Optimization'] },

  // Commerce
  { id: 'M07', code: 'M07', name: 'Counter POS Ticketing', context: 'commerce', description: 'Station ticket sales, cash/card collection, receipt printing, and cash drawer reconciliation.', iconName: 'Store', path: '/modules/m07', status: 'IMPLEMENTED', keyFeatures: ['Fast Ticketing', 'Cash Drawer Shift', 'Receipt Printing'] },
  { id: 'M08', code: 'M08', name: 'Online Booking & Web Portal', context: 'commerce', description: 'Customer web interface for route search, seat selection, and digital ticket purchase.', iconName: 'Globe', path: '/modules/m08', status: 'IMPLEMENTED', keyFeatures: ['Seat Map Picker', 'Mobile Money Pay', 'Digital QR Ticket'] },
  { id: 'M09', code: 'M09', name: 'Corporate Account & B2B Booking', context: 'commerce', description: 'Business accounts, employee travel authorizations, and monthly consolidated invoicing.', iconName: 'Briefcase', path: '/modules/m09', status: 'IMPLEMENTED', keyFeatures: ['B2B Credit Limits', 'Employee Quota', 'Invoicing'] },
  { id: 'M10', code: 'M10', name: 'Travel Cards & Stored Value', context: 'commerce', description: 'Rechargeable contactless transport cards, RFID top-ups, and balance checks.', iconName: 'CreditCard', path: '/modules/m10', status: 'IMPLEMENTED', keyFeatures: ['RFID Card Issue', 'Balance Reload', 'Transaction History'] },
  { id: 'M11', code: 'M11', name: 'Loyalty & Promotional Programs', context: 'commerce', description: 'Frequent traveler points, reward redemption, discount vouchers, and campaigns.', iconName: 'Award', path: '/modules/m11', status: 'IMPLEMENTED', keyFeatures: ['Points Engine', 'Promo Vouchers', 'Tier Management'] },
  { id: 'M13', code: 'M13', name: 'Customer CRM & Support', context: 'commerce', description: 'Passenger feedback, inquiry ticketing, lost and found, and communication logs.', iconName: 'Headphones', path: '/modules/m13', status: 'IMPLEMENTED', keyFeatures: ['Inquiry Desk', 'Lost & Found', 'SMS Broadcasts'] },
  { id: 'M14', code: 'M14', name: 'Claims, Refunds & Cancellations', context: 'commerce', description: 'Ticket cancellation workflows, refund calculations, and passenger compensation claims.', iconName: 'RefreshCw', path: '/modules/m14', status: 'IMPLEMENTED', keyFeatures: ['Refund Policy Engine', 'Cancellation Fee', 'Voucher Issuance'] },
  { id: 'M15', code: 'M15', name: 'Agency & Partner Portal', context: 'commerce', description: 'Third-party travel agencies, commission settlements, and agent seat allotments.', iconName: 'Network', path: '/modules/m15', status: 'IMPLEMENTED', keyFeatures: ['Commission Tracking', 'Allotment Quotas', 'Sub-Agent Ledger'] },
  { id: 'M41', code: 'M41', name: 'Dynamic Pricing Engine', context: 'commerce', description: 'Demand-based pricing rules, early bird discounts, and last-minute surge adjustments.', iconName: 'LineChart', path: '/modules/m41', status: 'IMPLEMENTED', keyFeatures: ['Occupancy Triggers', 'Time-Based Rules', 'Manual Overrides'] },
  { id: 'M42', code: 'M42', name: 'Ancillary Sales & Services', context: 'commerce', description: 'Extra luggage sales, travel insurance add-ons, onboard snacks, and priority boarding.', iconName: 'ShoppingBag', path: '/modules/m42', status: 'IMPLEMENTED', keyFeatures: ['Insurance Add-on', 'Extra Baggage Fees', 'Onboard Products'] },

  // Logistics
  { id: 'M16', code: 'M16', name: 'Parcel & Cargo Acceptance', context: 'logistics', description: 'Cargo intake, weight calculation, security screening check, and waybill generation.', iconName: 'Package', path: '/modules/m16', status: 'IMPLEMENTED', keyFeatures: ['Weight & Volume Calc', 'Security Check', 'Waybill Print'] },
  { id: 'M17', code: 'M17', name: 'Waybill Tracking & Transit', context: 'logistics', description: 'Cargo manifest loading, bus cargo compartment assignment, and delivery tracking.', iconName: 'Truck', path: '/modules/m17', status: 'IMPLEMENTED', keyFeatures: ['Cargo Manifest', 'Transit Scans', 'Delivery Confirmation'] },
  { id: 'M18', code: 'M18', name: 'Cargo Pricing & Rate Tables', context: 'logistics', description: 'Weight brackets, fragile item surcharges, volumetric rates, and corporate tariffs.', iconName: 'FileText', path: '/modules/m18', status: 'IMPLEMENTED', keyFeatures: ['Weight Brackets', 'Volumetric Formula', 'Special Handling'] },
  { id: 'M19', code: 'M19', name: 'Warehouse & Hub Inventory', context: 'logistics', description: 'Cargo storage racks, unclaimed parcel holding, and hub transfer staging.', iconName: 'Warehouse', path: '/modules/m19', status: 'IMPLEMENTED', keyFeatures: ['Storage Racks', 'Unclaimed Shelf', 'Hub Transfers'] },
  { id: 'M20', code: 'M20', name: 'Last-Mile Delivery & Courier', context: 'logistics', description: 'Courier dispatch, recipient notification SMS, proof of delivery, and POD capture.', iconName: 'Bike', path: '/modules/m20', status: 'IMPLEMENTED', keyFeatures: ['Courier Assignment', 'SMS Notification', 'Digital Signature'] },

  // Resources
  { id: 'M24', code: 'M24', name: 'Fuel & Energy Management', context: 'resources', description: 'Fuel pump logs, tank inventory, consumption efficiency audits, and theft detection.', iconName: 'Fuel', path: '/modules/m24', status: 'IMPLEMENTED', keyFeatures: ['Pump Meter Log', 'Tank Reorder', 'Efficiency Ratio'] },
  { id: 'M27', code: 'M27', name: 'Workshop Maintenance & Repairs', context: 'resources', description: 'Repair job cards, mechanic work logs, service bays, and defect resolutions.', iconName: 'Wrench', path: '/modules/m27', status: 'IMPLEMENTED', keyFeatures: ['Job Cards', 'Mechanic Allocation', 'Repair History'] },
  { id: 'M28', code: 'M28', name: 'Spare Parts Inventory & Procurement', context: 'resources', description: 'Spare parts stock levels, reorder alerts, supplier catalogs, and part issues.', iconName: 'Cpu', path: '/modules/m28', status: 'IMPLEMENTED', keyFeatures: ['Stock Levels', 'Reorder Triggers', 'Part Issuance'] },
  { id: 'M30', code: 'M30', name: 'Payroll & Compensation', context: 'resources', description: 'Salary calculations, trip allowances, overtime, deductions, and pay slip generation.', iconName: 'DollarSign', path: '/modules/m30', status: 'IMPLEMENTED', keyFeatures: ['Base Salary', 'Trip Allowances', 'Deductions & Tax'] },
  { id: 'M31', code: 'M31', name: 'Asset Management', context: 'resources', description: 'IT equipment, station furniture, POS terminals, generators, and depreciation.', iconName: 'LayoutGrid', path: '/modules/m31', status: 'IMPLEMENTED', keyFeatures: ['Asset Register', 'Depreciation Schedule', 'Custodian Tracking'] },
  { id: 'M35', code: 'M35', name: 'Procurement & Purchase Orders', context: 'resources', description: 'Requisitions, purchase orders, goods received notes, and supplier approvals.', iconName: 'ShoppingCart', path: '/modules/m35', status: 'IMPLEMENTED', keyFeatures: ['Purchase Requisition', 'PO Approval Flow', 'GRN Matching'] },
  { id: 'M36', code: 'M36', name: 'Vendor & Supplier Management', context: 'resources', description: 'Supplier directory, performance ratings, contract renewals, and vendor ledgers.', iconName: 'UserCheck', path: '/modules/m36', status: 'IMPLEMENTED', keyFeatures: ['Vendor Directory', 'Contract Tracking', 'Performance Score'] },
  { id: 'M37', code: 'M37', name: 'Uniforms & PPE Management', context: 'resources', description: 'Driver uniforms, safety boots, high-vis vests issuance, and replacement tracking.', iconName: 'Shirt', path: '/modules/m37', status: 'IMPLEMENTED', keyFeatures: ['PPE Issuance', 'Size Matrix', 'Replacement Cycle'] },
  { id: 'M38', code: 'M38', name: 'Facility & Property Management', context: 'resources', description: 'Terminal lease agreements, utility bills, generator maintenance, and security contracts.', iconName: 'Building', path: '/modules/m38', status: 'IMPLEMENTED', keyFeatures: ['Lease Register', 'Utility Tracking', 'Facility Repairs'] },

  // Finance
  { id: 'M32', code: 'M32', name: 'General Ledger & Accounts', context: 'finance', description: 'Chart of accounts, journal entries, balance sheet, and income statement generation.', iconName: 'BookOpen', path: '/modules/m32', status: 'IMPLEMENTED', keyFeatures: ['Chart of Accounts', 'Journal Voucher', 'Trial Balance'] },
  { id: 'M33', code: 'M33', name: 'Cash Management & Bank Reconciliations', context: 'finance', description: 'Bank accounts, daily drawer drops, cash deposits, and automated bank reconciliation.', iconName: 'Landmark', path: '/modules/m33', status: 'IMPLEMENTED', keyFeatures: ['Bank Reconciliation', 'Cash Drops', 'Drawer Audits'] },
  { id: 'M34', code: 'M34', name: 'Tax & Regulatory Compliance', context: 'finance', description: 'VAT calculations, withholding tax, road transport levies, and official tax reporting.', iconName: 'Receipt', path: '/modules/m34', status: 'IMPLEMENTED', keyFeatures: ['VAT Ledger', 'Withholding Tax', 'Statutory Returns'] },

  // Governance & Reporting
  { id: 'M43', code: 'M43', name: 'BI & Executive Analytics', context: 'governance_reporting', description: 'Executive KPIs, revenue dashboards, occupancy trends, and custom report builder.', iconName: 'BarChart3', path: '/modules/m43', status: 'IMPLEMENTED', keyFeatures: ['Executive Dashboard', 'Revenue Trends', 'Export Reports'] },
  { id: 'M44', code: 'M44', name: 'Compliance & Safety Audit', context: 'governance_reporting', description: 'Regulatory inspections, driver alcohol test logs, speed limiter audits, and safety scoring.', iconName: 'FileCheck', path: '/modules/m44', status: 'IMPLEMENTED', keyFeatures: ['Safety Audit Trail', 'Alcohol Check Logs', 'Regulatory Filing'] }
];

export const INITIAL_BRANCHES: BranchTerminal[] = [
  { id: 'BRN-01', code: 'YDE-01', name: 'Yaoundé Central Terminal', city: 'Yaoundé', address: 'Mvan Interurban Station, Yaoundé', managerName: 'Jean-Baptiste Mbah', activeCounters: 8, status: 'ACTIVE' },
  { id: 'BRN-02', code: 'DLA-01', name: 'Douala Akwa Agency', city: 'Douala', address: 'Boulevard de la Liberté, Akwa, Douala', managerName: 'Marie-Claire Ngo', activeCounters: 10, status: 'ACTIVE' },
  { id: 'BRN-03', code: 'BFM-01', name: 'Bafoussam Main Depot', city: 'Bafoussam', address: 'Station Rond-Point Express, Bafoussam', managerName: 'Alain Tientcheu', activeCounters: 4, status: 'ACTIVE' },
  { id: 'BRN-04', code: 'GRoua-01', name: 'Garoua North Hub', city: 'Garoua', address: 'Avenue Principale, Garoua', managerName: 'Ibrahim Sani', activeCounters: 3, status: 'ACTIVE' },
  { id: 'BRN-05', code: 'BMT-01', name: 'Bamenda Station', city: 'Bamenda', address: 'Commercial Avenue, Bamenda', managerName: 'Nformi Eric', activeCounters: 4, status: 'ACTIVE' }
];

export const INITIAL_VEHICLES: Vehicle[] = [
  { id: 'VEH-01', registrationNumber: 'LT-458-AB', fleetNumber: 'BUS-101', model: 'Yutong ZK6122H VIP 54-Seater', capacity: 54, type: 'VIP_COACH', currentBranchId: 'BRN-01', status: 'AVAILABLE', mileage: 142500, fuelLevelPercent: 92, lastServiceDate: '2026-11-10' },
  { id: 'VEH-02', registrationNumber: 'CE-992-XY', fleetNumber: 'BUS-102', model: 'King Long XMQ6129Y Luxury', capacity: 60, type: 'VIP_COACH', currentBranchId: 'BRN-02', status: 'IN_TRANSIT', mileage: 98400, fuelLevelPercent: 65, lastServiceDate: '2026-11-15' },
  { id: 'VEH-03', registrationNumber: 'OU-114-ZZ', fleetNumber: 'MINI-201', model: 'Toyota Coaster 30-Seater', capacity: 30, type: 'MINIBUS', currentBranchId: 'BRN-03', status: 'AVAILABLE', mileage: 215000, fuelLevelPercent: 88, lastServiceDate: '2026-10-28' },
  { id: 'VEH-04', registrationNumber: 'LT-771-CD', fleetNumber: 'BUS-103', model: 'Yutong ZK6122H VIP 54-Seater', capacity: 54, type: 'VIP_COACH', currentBranchId: 'BRN-01', status: 'MAINTENANCE', mileage: 189000, fuelLevelPercent: 30, lastServiceDate: '2026-09-12' },
  { id: 'VEH-05', registrationNumber: 'CE-333-EF', fleetNumber: 'TRK-501', model: 'Mercedes-Benz Actros Cargo 15T', capacity: 15000, type: 'CARGO_TRUCK', currentBranchId: 'BRN-02', status: 'AVAILABLE', mileage: 310000, fuelLevelPercent: 95, lastServiceDate: '2026-11-01' }
];

export const INITIAL_TRIPS: RouteTrip[] = [
  { id: 'TRP-101', routeCode: 'YDE-DLA-01', origin: 'Yaoundé', destination: 'Douala', departureTime: '06:30 AM', arrivalTime: '10:45 AM', vehicleId: 'VEH-01', driverName: 'Paul Kamga', priceCFA: 4500, totalSeats: 54, bookedSeats: 48, status: 'BOARDING' },
  { id: 'TRP-102', routeCode: 'YDE-DLA-02', origin: 'Yaoundé', destination: 'Douala', departureTime: '09:00 AM', arrivalTime: '01:15 PM', vehicleId: 'VEH-02', driverName: 'Etienne Mpondo', priceCFA: 4500, totalSeats: 60, bookedSeats: 60, status: 'DEPARTED' },
  { id: 'TRP-103', routeCode: 'DLA-BFM-01', origin: 'Douala', destination: 'Bafoussam', departureTime: '07:00 AM', arrivalTime: '01:30 PM', vehicleId: 'VEH-03', driverName: 'Issa Mohammed', priceCFA: 6000, totalSeats: 30, bookedSeats: 22, status: 'DEPARTED' },
  { id: 'TRP-104', routeCode: 'YDE-BFM-01', origin: 'Yaoundé', destination: 'Bafoussam', departureTime: '08:15 AM', arrivalTime: '01:00 PM', vehicleId: 'VEH-04', driverName: 'Jean Nguema', priceCFA: 5500, totalSeats: 54, bookedSeats: 12, status: 'SCHEDULED' },
  { id: 'TRP-105', routeCode: 'YDE-GRoua-01', origin: 'Yaoundé', destination: 'Garoua', departureTime: '05:00 PM', arrivalTime: '08:00 AM (+1)', vehicleId: 'VEH-01', driverName: 'Pierre Atangana', priceCFA: 18500, totalSeats: 54, bookedSeats: 35, status: 'SCHEDULED' }
];

export const INITIAL_BOOKINGS: TicketBooking[] = [
  { id: 'BKG-901', pnr: 'TRP-8841-CM', passengerName: 'Dr. Roger Nlend', passengerPhone: '+237 699 12 34 56', tripId: 'TRP-101', routeSummary: 'Yaoundé -> Douala (06:30 AM)', seatNumber: '12A', amountPaid: 4500, paymentMethod: 'MOBILE_MONEY', status: 'CONFIRMED', bookingDate: '2026-12-03 05:12', issuedByBranch: 'Yaoundé Central Terminal' },
  { id: 'BKG-902', pnr: 'TRP-8842-CM', passengerName: 'Grace Abena', passengerPhone: '+237 677 88 99 00', tripId: 'TRP-101', routeSummary: 'Yaoundé -> Douala (06:30 AM)', seatNumber: '12B', amountPaid: 4500, paymentMethod: 'CASH', status: 'BOARDED', bookingDate: '2026-12-03 05:20', issuedByBranch: 'Yaoundé Central Terminal' },
  { id: 'BKG-903', pnr: 'TRP-8843-CM', passengerName: 'Marcelle Eyenga', passengerPhone: '+237 655 43 21 09', tripId: 'TRP-102', routeSummary: 'Yaoundé -> Douala (09:00 AM)', seatNumber: '04C', amountPaid: 4500, paymentMethod: 'MOBILE_MONEY', status: 'CONFIRMED', bookingDate: '2026-12-02 18:45', issuedByBranch: 'Douala Akwa Agency' }
];

export const INITIAL_WAYBILLS: ParcelWaybill[] = [
  { id: 'WBL-301', waybillNumber: 'WAY-9021-CM', senderName: 'Talla Electronic Store', senderPhone: '+237 670 11 22 33', recipientName: 'Boutique Express Douala', recipientPhone: '+237 690 44 55 66', originBranch: 'Yaoundé Central Terminal', destinationBranch: 'Douala Akwa Agency', weightKg: 14.5, declaredValueCFA: 350000, shippingFeeCFA: 7500, status: 'IN_TRANSIT', createdAt: '2026-12-03 06:00' },
  { id: 'WBL-302', waybillNumber: 'WAY-9022-CM', senderName: 'Pharmacie du Progrès', senderPhone: '+237 677 33 44 55', recipientName: 'Dr. Kima Medical', recipientPhone: '+237 671 22 11 00', originBranch: 'Yaoundé Central Terminal', destinationBranch: 'Bafoussam Main Depot', weightKg: 8.0, declaredValueCFA: 180000, shippingFeeCFA: 5000, status: 'RECEIVED_AT_HUB', createdAt: '2026-12-03 07:15' }
];

export const INITIAL_MAINTENANCE: MaintenanceRecord[] = [
  { id: 'MNT-401', vehicleId: 'VEH-04', vehicleRegistration: 'LT-771-CD', serviceType: 'CORRECTIVE', reportedDate: '2026-12-01', technician: 'Alain Tientcheu', costCFA: 125000, status: 'IN_PROGRESS', notes: 'Brake pads replacement and front suspension damping check.' },
  { id: 'MNT-402', vehicleId: 'VEH-02', vehicleRegistration: 'CE-992-XY', serviceType: 'PREVENTIVE', reportedDate: '2026-11-15', technician: 'Jean-Pierre Mbarga', costCFA: 65000, status: 'COMPLETED', notes: 'Scheduled 50,000km oil filter and lubricant replacement.' }
];

export const INITIAL_TRANSACTIONS: FinancialTransaction[] = [
  { id: 'TXN-801', referenceNumber: 'REV-2026-1203-001', accountCode: '4010', accountName: 'Passenger Ticket Revenue', type: 'REVENUE', amountCFA: 450000, branchId: 'BRN-01', date: '2026-12-03', description: 'Morning shift ticket sales - Yaoundé Central', status: 'POSTED' },
  { id: 'TXN-802', referenceNumber: 'REV-2026-1203-002', accountCode: '4020', accountName: 'Cargo & Waybill Revenue', type: 'REVENUE', amountCFA: 85000, branchId: 'BRN-01', date: '2026-12-03', description: 'Express parcel waybill fees', status: 'POSTED' },
  { id: 'TXN-803', referenceNumber: 'EXP-2026-1203-001', accountCode: '6100', accountName: 'Fuel & Lubricants Expense', type: 'EXPENSE', amountCFA: 180000, branchId: 'BRN-02', date: '2026-12-03', description: 'Fleet diesel replenishment - Bus-102', status: 'RECONCILED' }
];
