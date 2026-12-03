-- V4__seed_cameroon_sys_and_demo.sql
-- Cameroon-first SYSCOHADA Chart of Accounts, Operational Branches, and Isolated Synthetic Demo Data
-- Production bootstrap MUST disable demo seeds (DEMO_MODE=false) and replace with operator-approved packs.

-- 1. Company Profile (M02-P01)
INSERT INTO branches.company_profile (id, legal_name, trade_name, registration_no, tax_id, base_currency, timezone, config_version)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Société Camerounaise de Transport Interurbain SA (DEMO)',
  'CamTransport Interurbain',
  'RC/YAE/2026/B/0412-DEMO',
  'M012600048219A-UNVERIFIED',
  'XAF',
  'Africa/Douala',
  1
) ON CONFLICT (id) DO NOTHING;

-- 2. Branches & Terminals (M02-P02)
INSERT INTO branches.branch (id, code, name, type, city, address, opening_hours, status)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'YAO-MVA', 'Yaoundé Mvan Central Terminal', 'TERMINAL', 'Yaoundé', 'Carrefour Mvan, RN3', 18, 'ACTIVE'),
  ('10000000-0000-0000-0000-000000000002', 'DLA-AKW', 'Douala Akwa Passenger & Cargo Hub', 'TERMINAL', 'Douala', 'Boulevard de la Liberté, Akwa', 18, 'ACTIVE'),
  ('10000000-0000-0000-0000-000000000003', 'BAF-CEN', 'Bafoussam West Regional Depot', 'DEPOT', 'Bafoussam', 'Avenue de la République', 16, 'ACTIVE'),
  ('10000000-0000-0000-0000-000000000004', 'GRA-NTH', 'Garoua North Hub', 'TERMINAL', 'Garoua', 'Quartier Plateau', 14, 'ACTIVE'),
  ('10000000-0000-0000-0000-000000000005', 'KBI-PRT', 'Kribi Coastal Terminal', 'COUNTER', 'Kribi', 'Route du Port', 14, 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 3. SYSCOHADA Chart of Accounts (M32-P01 — Requires Accountant Activation before Live Posting)
INSERT INTO accounting.ledger_account (id, account_code, name, type, parent, currency, status)
VALUES
  ('30000000-0000-0000-0000-000000000571', '571100', 'Caisse Agence Centrale XAF (Cash Drawer)', 'ASSET', '571', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000521', '521100', 'Banque Locale CEMAC XAF', 'ASSET', '521', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000471', '471100', 'Comptes d''attente Prestataires Mobile Money (MTN/OM Clearing)', 'ASSET', '471', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000411', '411100', 'Clients Entreprises & Comptes Corporates', 'ASSET', '411', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000477', '477100', 'Produits constatés d''avance (Unearned Transport Revenue)', 'LIABILITY', '477', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000443', '443200', 'TVA Facturée sur Prestations (19.25% configurable)', 'LIABILITY', '443', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000419', '419800', 'Remboursements Clients à Payer (Refund Payable)', 'LIABILITY', '419', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000706', '706100', 'Ventes Billetterie Passagers Interurbain', 'REVENUE', '706', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000707', '707100', 'Produits Colis & Fret Messagerie', 'REVENUE', '707', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000604', '604200', 'Achats Carburant & Lubrifiants Flotte', 'EXPENSE', '604', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000624', '624100', 'Entretien, Réparations & Pneumatiques', 'EXPENSE', '624', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000631', '631800', 'Frais Commissions Paiement Mobile Money', 'EXPENSE', '631', 'XAF', 'DRAFT_PENDING_APPROVAL'),
  ('30000000-0000-0000-0000-000000000661', '661100', 'Rémunérations Personnel & Primes Équipage', 'EXPENSE', '661', 'XAF', 'DRAFT_PENDING_APPROVAL')
ON CONFLICT (id) DO NOTHING;

-- 4. Synthetic Demo Principals & Scoped Assignments (Separated by Distinct Approver)
INSERT INTO identity.principal (id, issuer, subject, username, display_name, email, identity_type, status)
VALUES
  ('20000000-0000-0000-0000-000000000001', 'https://auth.demo.local/realms/transport', 'sub-hq-exec', 'exec.demo', 'Jean-Marc Mbarga (DEMO)', 'exec@transport-erp.demo', 'STAFF', 'ACTIVE'),
  ('20000000-0000-0000-0000-000000000002', 'https://auth.demo.local/realms/transport', 'sub-hq-admin', 'admin.demo', 'Solange Ndongo (DEMO)', 'admin@transport-erp.demo', 'STAFF', 'ACTIVE'),
  ('20000000-0000-0000-0000-000000000003', 'https://auth.demo.local/realms/transport', 'sub-cashier-yao', 'cashier.yao', 'Amina Bello (DEMO)', 'cashier.yao@transport-erp.demo', 'STAFF', 'ACTIVE'),
  ('20000000-0000-0000-0000-000000000004', 'https://auth.demo.local/realms/transport', 'sub-dispatch-yao', 'dispatch.yao', 'Thierry Fotso (DEMO)', 'dispatch.yao@transport-erp.demo', 'STAFF', 'ACTIVE'),
  ('20000000-0000-0000-0000-000000000005', 'https://auth.demo.local/realms/transport', 'sub-safety-hq', 'safety.hq', 'Dr. Paul Eyenga (DEMO)', 'safety@transport-erp.demo', 'STAFF', 'ACTIVE'),
  ('20000000-0000-0000-0000-000000000006', 'https://auth.demo.local/realms/transport', 'sub-finance-mgr', 'finance.mgr', 'Claudine Atangana (DEMO)', 'finance@transport-erp.demo', 'STAFF', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO authorization.role_assignment (id, principal_id, role_code, scope_type, scope_id, valid_from, status, requested_by, approved_by, activated_by, justification)
VALUES
  ('21000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'HQ_EXEC', 'HQ_AGGREGATE', 'COMPANY', now(), 'ACTIVE', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000002', 'Initial executive oversight seed (DEMO)'),
  ('21000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', 'CASHIER', 'ASSIGNED_BRANCH', '10000000-0000-0000-0000-000000000001', now(), 'ACTIVE', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000002', 'Yaoundé Mvan Counter Cashier (DEMO)'),
  ('21000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000004', 'DISPATCHER', 'ASSIGNED_TERMINAL', '10000000-0000-0000-0000-000000000001', now(), 'ACTIVE', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'Yaoundé Mvan Bay Dispatcher (DEMO)')
ON CONFLICT (id) DO NOTHING;
