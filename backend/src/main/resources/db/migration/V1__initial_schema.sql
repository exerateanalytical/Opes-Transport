-- V1__initial_schema.sql: Transport ERP Master Schema (SRS-001)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. Organizations & Branches (M01, M02)
CREATE TABLE branches (
    branch_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    type VARCHAR(32) NOT NULL, -- HQ, TERMINAL, WAREHOUSE, COUNTER
    address TEXT NOT NULL,
    city VARCHAR(64) NOT NULL,
    country VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(128) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL, -- ADMIN, DISPATCHER, CASHIER, DRIVER, AUDITOR
    branch_id UUID REFERENCES branches(branch_id),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Fleet & Assets (M15, M16)
CREATE TABLE vehicles (
    vehicle_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_number VARCHAR(32) NOT NULL UNIQUE,
    fleet_type VARCHAR(32) NOT NULL, -- BUS, TRUCK, VAN
    make_model VARCHAR(64) NOT NULL,
    capacity_seats INT,
    capacity_weight_kg DECIMAL(10,2),
    current_branch_id UUID REFERENCES branches(branch_id),
    status VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, IN_TRANSIT, MAINTENANCE, RETIRED
    odometer_km INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE drivers (
    driver_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(128) NOT NULL,
    license_number VARCHAR(64) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OFF_DUTY', -- ON_DUTY, ASSIGNED, OFF_DUTY, SUSPENDED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Operations & Trips (M06, M07)
CREATE TABLE routes (
    route_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    route_code VARCHAR(32) NOT NULL UNIQUE,
    origin_branch_id UUID REFERENCES branches(branch_id),
    destination_branch_id UUID REFERENCES branches(branch_id),
    distance_km DECIMAL(8,2) NOT NULL,
    estimated_duration_mins INT NOT NULL,
    base_fare DECIMAL(10,2) NOT NULL
);

CREATE TABLE trips (
    trip_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trip_code VARCHAR(32) NOT NULL UNIQUE,
    route_id UUID REFERENCES routes(route_id),
    vehicle_id UUID REFERENCES vehicles(vehicle_id),
    driver_id UUID REFERENCES drivers(driver_id),
    departure_time TIMESTAMP WITH TIME ZONE NOT NULL,
    arrival_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED', -- SCHEDULED, BOARDING, DEPARTED, COMPLETED, CANCELLED
    available_seats INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bookings & Reservations (M08, M09, M10)
CREATE TABLE bookings (
    booking_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pnr_code VARCHAR(16) NOT NULL UNIQUE,
    trip_id UUID REFERENCES trips(trip_id),
    passenger_name VARCHAR(128) NOT NULL,
    passenger_phone VARCHAR(32) NOT NULL,
    seat_number VARCHAR(8) NOT NULL,
    fare_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(32) NOT NULL DEFAULT 'PAID', -- PAID, PENDING, REFUNDED
    booking_status VARCHAR(32) NOT NULL DEFAULT 'CONFIRMED', -- CONFIRMED, CANCELLED, BOARDED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Cargo & Waybills (M11, M12, M13)
CREATE TABLE waybills (
    waybill_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_number VARCHAR(32) NOT NULL UNIQUE,
    origin_branch_id UUID REFERENCES branches(branch_id),
    destination_branch_id UUID REFERENCES branches(branch_id),
    sender_name VARCHAR(128) NOT NULL,
    receiver_name VARCHAR(128) NOT NULL,
    weight_kg DECIMAL(10,2) NOT NULL,
    declared_value DECIMAL(10,2) NOT NULL,
    shipping_fee DECIMAL(10,2) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'BOOKED', -- BOOKED, DISPATCHED, IN_TRANSIT, DELIVERED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Financial Ledger (M26, M27)
CREATE TABLE ledger_accounts (
    account_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_code VARCHAR(32) NOT NULL UNIQUE,
    account_name VARCHAR(128) NOT NULL,
    account_type VARCHAR(32) NOT NULL, -- ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00
);

CREATE TABLE transactions (
    transaction_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_number VARCHAR(64) NOT NULL UNIQUE,
    account_id UUID REFERENCES ledger_accounts(account_id),
    amount DECIMAL(12,2) NOT NULL,
    transaction_type VARCHAR(16) NOT NULL, -- DEBIT, CREDIT
    description TEXT,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Initial Seed Data
INSERT INTO branches (code, name, type, address, city, country) VALUES
('HQ-01', 'Central Headquarters', 'HQ', '100 Transport Plaza', 'Metropolis', 'USA'),
('TRM-01', 'North Terminal Hub', 'TERMINAL', '452 Expressway Ave', 'Metropolis', 'USA'),
('TRM-02', 'South Port Terminal', 'TERMINAL', '89 Harbor Blvd', 'Port City', 'USA'),
('CNT-01', 'Downtown Booking Counter', 'COUNTER', '12 Main Street', 'Metropolis', 'USA');

INSERT INTO ledger_accounts (account_code, account_name, account_type, balance) VALUES
('1000', 'Operating Cash Account', 'ASSET', 250000.00),
('1200', 'Accounts Receivable - Freight', 'ASSET', 45000.00),
('2000', 'Accounts Payable - Fuel & Parts', 'LIABILITY', 32000.00),
('4000', 'Passenger Ticket Revenue', 'REVENUE', 890000.00),
('4100', 'Cargo & Freight Revenue', 'REVENUE', 420000.00),
('5000', 'Fleet Maintenance Expense', 'EXPENSE', 125000.00);
