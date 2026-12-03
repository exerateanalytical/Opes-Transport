import React, { useState } from 'react';
import { SPEC_DATA } from '../../data/generatedSpec';
import { StatusLabel } from '../ui/SharedPrimitives';
import { Database, ShieldCheck, Server, Copy, Check } from 'lucide-react';

export const BackendArchitectureView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const runCmds = `cd backend && ./mvnw verify\ndocker compose -f infra/compose.dev.yml up --build`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(runCmds);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="erp-panel p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[24px] leading-tight font-bold text-[#172B3A]">
            Java 21 Spring Boot + PostgreSQL Production Repository & Verification
          </h1>
          <StatusLabel tone="warning" label="Java/PG Unavailable in Browser Sandbox" />
        </div>
        <p className="text-xs text-[#465A69]">
          Per TRANSPORT-ERP-SRS-001 & UX-SEC-002, Node/Vite serves only this frontend preview. All authoritative business logic,
          PostgreSQL Flyway migrations, RLS constraints, and Testcontainers suites live in <code>/backend</code>, <code>/edge</code>, <code>/contracts</code>, and <code>/infra</code>.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="erp-panel p-4 space-y-1">
          <div className="text-xs text-[#465A69]">Authoritative Modules</div>
          <div className="text-2xl font-bold tabular-nums">{SPEC_DATA.modules.length}</div>
          <div className="text-xs text-[#176448] font-semibold">M01 to M45 Complete</div>
        </div>
        <div className="erp-panel p-4 space-y-1">
          <div className="text-xs text-[#465A69]">ERP + Public/Account Pages</div>
          <div className="text-2xl font-bold tabular-nums">{SPEC_DATA.pages.length} + {SPEC_DATA.publicPages.length + SPEC_DATA.accountPages.length}</div>
          <div className="text-xs text-[#465A69]">176 ERP + 16 Public + 9 Account</div>
        </div>
        <div className="erp-panel p-4 space-y-1">
          <div className="text-xs text-[#465A69]">Role Workspaces & Grants</div>
          <div className="text-2xl font-bold tabular-nums">{SPEC_DATA.roleWorkspaces.length} / {Object.keys(SPEC_DATA.actionGrantsByPerm).length}</div>
          <div className="text-xs text-[#465A69]">37 Roles · 793 Action Grants</div>
        </div>
        <div className="erp-panel p-4 space-y-1">
          <div className="text-xs text-[#465A69]">PostgreSQL Schemas</div>
          <div className="text-2xl font-bold tabular-nums">45 + 5</div>
          <div className="text-xs text-[#465A69]">255 Domain Entities + RLS</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="erp-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172B3A] flex items-center gap-2">
            <Database className="w-4 h-4 text-[#17446B]" />
            <span>Flyway Migrations & Database Invariants</span>
          </h2>
          <ul className="text-xs text-[#172B3A] space-y-2 list-disc pl-4">
            <li><code>V1__initial_schema.sql</code> — identity.principal, authorization.permission (no wildcards), role_permission (CONDITIONAL_ALLOW vs WITHHELD), role_assignment, approval (CHECK maker &lt;&gt; checker), workspace.task, SHA-256 audit.event, outbox.idempotency_record.</li>
            <li><code>V2__domain_schemas_and_constraints.sql</code> — All 45 bounded-context schemas, 255 normalized domain tables, PostgreSQL <code>btree_gist</code> nonoverlap <code>int4range</code> seat claim exclusion constraint, and PostgreSQL Row-Level Security on branch tables.</li>
            <li><code>V3__seed_rbac_catalog_and_demo.sql</code> — Seeds exact 37 roles, 176 page reads, 793 actions, and explicit withheld constraints.</li>
            <li><code>V4__seed_cameroon_sys_and_demo.sql</code> — Cameroon XAF SYSCOHADA chart of accounts (draft pending accountant activation) and synthetic Cameroon branches.</li>
          </ul>
        </section>

        <section className="erp-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172B3A] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#17446B]" />
            <span>Java 21 Spring Boot Modular Monolith Services</span>
          </h2>
          <ul className="text-xs text-[#172B3A] space-y-2 list-disc pl-4">
            <li><code>PolicyDecisionEngine</code> — 7-step deny-by-default evaluator checking principal active status, branch/self scope, withheld rules, offline T2/T3 restrictions, and MFA.</li>
            <li><code>ApprovalService</code> — Immutable SHA-256 payload digest + transactional one-time consumption + maker != checker verification.</li>
            <li><code>HoldBookingHandler</code> — Atomic PostgreSQL seat hold mapping SQLSTATE <code>23P01</code> to RFC 9457 <code>409 SEAT_UNAVAILABLE</code>.</li>
            <li><code>PaymentGatewayAdapter</code> — Fail-closed MTN MoMo / Orange Money adapter returning <code>503 SERVICE_UNAVAILABLE</code> without verified credentials.</li>
            <li><code>RbacAndSecurityTest</code> &amp; <code>ArchitectureBoundariesTest</code> — Testcontainers PostgreSQL + MockMvc + ArchUnit verification.</li>
          </ul>
        </section>
      </div>

      <section className="erp-panel p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-[#172B3A] flex items-center gap-2">
            <Server className="w-4 h-4 text-[#17446B]" />
            <span>External Verification Commands (Docker / JDK 21 Host)</span>
          </div>
          <button type="button" onClick={handleCopy} className="erp-btn-secondary py-1.5 min-h-[36px] inline-flex items-center gap-1.5">
            {copied ? <Check className="w-3.5 h-3.5 text-[#176448]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Commands'}</span>
          </button>
        </div>
        <pre className="p-3 bg-[#F6F8FA] border border-[#D6DFE7] rounded-[6px] overflow-x-auto tabular-nums">
          {runCmds}
        </pre>
      </section>
    </div>
  );
};
