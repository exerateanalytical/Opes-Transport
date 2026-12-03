import React, { useState, useMemo } from 'react';
import {
  WorkflowTaskItem,
  AuditChainEntry,
  SYNTHETIC_TRIPS,
  SYNTHETIC_PARCELS,
  SYNTHETIC_EMPLOYEES,
  SYNTHETIC_SYSCOHADA_ACCOUNTS,
} from '../../data/domainSeedData';
import {
  evaluateActionPolicy,
  getRoleWorkspace,
  canSeeRestrictedSalary,
  maskPhoneForRole,
  canRoleReadPage,
} from '../../auth/rbacEngine';
import { SPEC_DATA } from '../../data/generatedSpec';
import { LocaleCode, formatXaf, formatDoualaDateTime, t } from '../../i18n/translations';
import {
  MetricCard,
  StatusLabel,
  FeedbackBanner,
  ConfirmActionDialog,
  EmptyState,
} from '../ui/SharedPrimitives';
import {
  ArrowRight,
  LockKeyhole,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';

interface RoleWorkspaceViewProps {
  roleCode: string;
  branchId: string;
  actorId: string;
  locale: LocaleCode;
  isOffline: boolean;
  tasks: WorkflowTaskItem[];
  onClaimTask: (taskId: string) => void;
  onDecideTask: (taskId: string, decision: 'APPROVED' | 'REJECTED', reason: string) => void;
  onNavigateModulePage: (moduleId: string, pageId?: string) => void;
  onOpenPublicPortal?: () => void;
  onRecordAudit: (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => void;
}

export const RoleWorkspaceView: React.FC<RoleWorkspaceViewProps> = ({
  roleCode,
  branchId,
  actorId,
  locale,
  isOffline,
  tasks,
  onClaimTask,
  onDecideTask,
  onNavigateModulePage,
  onOpenPublicPortal,
  onRecordAudit,
}) => {
  const ws = getRoleWorkspace(roleCode);
  const [policyBanner, setPolicyBanner] = useState<{ tone: 'success' | 'danger' | 'warning'; text: string } | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    task?: WorkflowTaskItem;
    decision?: 'APPROVED' | 'REJECTED';
  }>({ open: false });

  const isHqScope =
    ws.scopeContract.includes('HQ') ||
    ws.role === 'AUDITOR' ||
    ws.role === 'COMPLIANCE_OFFICER' ||
    ws.role === 'PRIVACY_OFFICER';

  const visibleTasks = tasks.filter(
    (tk) => (tk.assignedRole === roleCode || roleCode === 'AUDITOR') && (isHqScope || tk.branchId === branchId)
  );

  const readableModules = useMemo(() => {
    return SPEC_DATA.modules.filter((m) =>
      SPEC_DATA.pages.some((p) => p.moduleId === m.id && canRoleReadPage(roleCode, p.pageId, p.readPermission))
    );
  }, [roleCode]);

  const branchTrips = isHqScope ? SYNTHETIC_TRIPS : SYNTHETIC_TRIPS.filter((tr) => tr.originBranchId === branchId);
  const totalSeats = branchTrips.reduce((s, tr) => s + tr.totalSeats, 0);
  const soldSeats = branchTrips.reduce((s, tr) => s + tr.occupiedSeats.length, 0);
  const totalFuelL = branchTrips.reduce((s, tr) => s + tr.fuelLitersEst, 0);
  const totalDistKm = branchTrips.reduce((s, tr) => s + tr.distanceKm, 0);
  const gCo2PerPkm = totalDistKm > 0 && soldSeats > 0 ? Math.round((totalFuelL * 2680) / (totalDistKm * soldSeats)) : 0;

  const totalPayrollAggregate = SYNTHETIC_EMPLOYEES.reduce((s, e) => s + e.baseSalaryXaf, 0);
  const totalSyscohadaDebit = SYNTHETIC_SYSCOHADA_ACCOUNTS.reduce((s, a) => s + a.debitTotalXaf, 0);

  const computeKpiValue = (
    kpiLabel: string,
    definition: string,
    idx: number
  ): { value: string; detail: string; tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' } => {
    const low = kpiLabel.toLowerCase();
    if (roleCode === 'PUBLIC') {
      return { value: `${SYNTHETIC_TRIPS.length} Departures`, detail: 'Published corridors · Redacted tracking only' };
    }
    if (roleCode === 'AUDITOR') {
      return idx === 0
        ? { value: 'READ-ONLY', detail: 'Immutable audit scope · All mutations blocked', tone: 'info' }
        : { value: `${SPEC_DATA.pages.length} Pages`, detail: definition.slice(0, 65) };
    }
    if (low.includes('salary') || low.includes('payroll')) {
      return canSeeRestrictedSalary(roleCode)
        ? { value: formatXaf(totalPayrollAggregate, locale), detail: 'Restricted payroll clearance active', tone: 'success' }
        : { value: t(locale, 'redactedField'), detail: 'Requires HR_MANAGER / PAYROLL_OFFICER', tone: 'warning' };
    }
    if (low.includes('revenue') || low.includes('cash') || low.includes('ledger') || low.includes('variance') || low.includes('budget')) {
      return { value: formatXaf(totalSyscohadaDebit, locale), detail: definition.slice(0, 68), tone: 'neutral' };
    }
    if (low.includes('parcel') || low.includes('cargo') || low.includes('shipment') || low.includes('delivery')) {
      return { value: `${SYNTHETIC_PARCELS.length} Waybills`, detail: `Origin branch: ${branchId}` };
    }
    if (low.includes('fuel') || low.includes('emission') || low.includes('co2')) {
      return { value: `${gCo2PerPkm} gCO2e/pkm`, detail: 'Benchmark factor (unverified operator)' };
    }
    if (low.includes('seat') || low.includes('trip') || low.includes('dispatch') || low.includes('boarding') || low.includes('fleet')) {
      return { value: `${soldSeats} / ${totalSeats || 0}`, detail: `${branchTrips.length} active departures in scope` };
    }
    return {
      value: `${visibleTasks.length} Open`,
      detail: definition.slice(0, 68),
    };
  };

  const handleTestPermission = (permCode: string) => {
    const result = evaluateActionPolicy({
      role: roleCode,
      permission: permCode,
      isOffline,
    });
    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.demo`,
      role: roleCode,
      command: permCode,
      decision: result.allowed ? 'ALLOW' : 'DENY',
      reason: result.code,
    });
    setPolicyBanner({
      tone: result.allowed ? 'success' : 'danger',
      text: `${result.code}: ${result.reason}`,
    });
  };

  const moduleIdFromPageId = (pageId?: string): string => {
    if (!pageId) return 'M01';
    const match = pageId.match(/^(M\d{2})/i);
    return match ? match[1].toUpperCase() : 'M01';
  };

  return (
    <div className="space-y-6">
      {/* Role Header — strictly customized per role without crowded metadata pills */}
      <section className="erp-panel p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#465A69]">
            <span className="font-bold text-[#17446B]">{ws.role}</span>
            <span aria-hidden="true">·</span>
            <span>Preset: {ws.layoutPreset}</span>
            <span aria-hidden="true">·</span>
            <span>
              Entry: <span className="tabular-nums">{ws.entry}</span>
            </span>
          </div>
          <h1 className="text-[24px] leading-tight font-bold text-[#172B3A]">{ws.title}</h1>
          <p className="text-xs text-[#465A69]">
            {t(locale, 'scopeContractLabel')}: <span className="font-semibold text-[#172B3A]">{ws.scopeContract}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            {t(locale, 'branchBindingLabel')}:{' '}
            <span className="tabular-nums font-semibold text-[#172B3A]">
              {isHqScope ? 'HQ_AGGREGATE' : branchId}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#465A69] shrink-0 lg:text-right">
          <div>
            <div className="font-semibold text-[#172B3A] tabular-nums">{ws.readPermissions.length} Readable Pages</div>
            <div className="tabular-nums">
              {ws.conditionalActionPermissions.length} Grants · {ws.withheldActionPermissions.length} Withheld
            </div>
          </div>
          {isOffline && <StatusLabel tone="warning" label="Offline Protected" />}
        </div>
      </section>

      {policyBanner && (
        <FeedbackBanner
          tone={policyBanner.tone}
          text={policyBanner.text}
          dismissLabel={t(locale, 'dismiss')}
          onDismiss={() => setPolicyBanner(null)}
        />
      )}

      {/* Quick Actions BEFORE KPIs per UX-SEC-002 Section 4 */}
      <section aria-labelledby="quick-actions-heading" className="erp-panel p-4 space-y-3">
        <h2 id="quick-actions-heading" className="text-sm font-bold text-[#172B3A]">
          {t(locale, 'quickActions')} ({ws.role})
        </h2>
        <div className="flex flex-wrap gap-2">
          {ws.quickActions.map((qa, idx) => {
            const pageId = 'page_id' in qa ? qa.page_id : undefined;
            const targetRoute = qa.target;
            return (
              <button
                key={`${pageId ?? targetRoute}-${idx}`}
                type="button"
                onClick={() => {
                  if (pageId) {
                    onNavigateModulePage(moduleIdFromPageId(pageId), pageId);
                  } else if (onOpenPublicPortal) {
                    onOpenPublicPortal();
                  }
                }}
                className={
                  idx === 0
                    ? 'erp-btn-primary inline-flex items-center gap-2'
                    : 'erp-btn-secondary inline-flex items-center gap-2'
                }
              >
                <span>{qa.label}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Role-Specific Scoped KPIs */}
      <section aria-labelledby="role-kpis-heading" className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="role-kpis-heading" className="text-sm font-bold text-[#172B3A]">
            {t(locale, 'kpis')}
          </h2>
          <span className="text-xs text-[#465A69] tabular-nums">
            {formatDoualaDateTime(new Date().toISOString(), locale)} (Africa/Douala)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ws.kpiCards.slice(0, 4).map((kpi, idx) => {
            const computed = computeKpiValue(kpi.label, kpi.definition, idx);
            return (
              <MetricCard
                key={kpi.id}
                label={kpi.label}
                value={computed.value}
                detail={computed.detail}
                tone={computed.tone}
              />
            );
          })}
        </div>
      </section>

      {/* 7 / 5 Split: Priority Work Queue + Role Workflow Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Queue (7 cols) */}
        <section aria-labelledby="queue-heading" className="lg:col-span-7 erp-panel p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#EDF2F6] pb-3">
            <div>
              <h2 id="queue-heading" className="text-base font-bold text-[#172B3A]">
                {t(locale, 'urgentQueue')}
              </h2>
              <p className="text-xs text-[#465A69] mt-0.5">{ws.urgentQueue}</p>
            </div>
            <span className="text-xs font-semibold text-[#465A69] tabular-nums shrink-0">
              {visibleTasks.length} Items
            </span>
          </div>

          {visibleTasks.length === 0 ? (
            <EmptyState
              title={t(locale, 'queueClearTitle')}
              description={`${ws.role} · ${branchId}`}
            />
          ) : (
            <div className="divide-y divide-[#EDF2F6]">
              {visibleTasks.map((tk) => (
                <div key={tk.id} className="py-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-sm text-[#172B3A]">{tk.title}</div>
                    <StatusLabel
                      tone={
                        tk.status === 'APPROVED'
                          ? 'success'
                          : tk.status === 'REJECTED'
                          ? 'danger'
                          : tk.priority === 'CRITICAL'
                          ? 'warning'
                          : 'info'
                      }
                      label={tk.status}
                    />
                  </div>
                  <div className="text-xs text-[#465A69] flex flex-wrap gap-x-2">
                    <span className="tabular-nums">{tk.subjectRef}</span>
                    <span aria-hidden="true">·</span>
                    <span>Maker: {tk.makerName}</span>
                    <span aria-hidden="true">·</span>
                    <span>v{tk.version}</span>
                    {tk.amountXaf && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-semibold text-[#172B3A]">
                          {formatXaf(tk.amountXaf, locale)}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {tk.status === 'OPEN' && (
                      <button type="button" onClick={() => onClaimTask(tk.id)} className="erp-btn-secondary">
                        {t(locale, 'claimTask')}
                      </button>
                    )}
                    {(tk.status === 'OPEN' || tk.status === 'CLAIMED' || tk.status === 'PENDING_APPROVAL') &&
                      roleCode !== 'AUDITOR' && (
                        <>
                          <button
                            type="button"
                            disabled={isOffline}
                            onClick={() => {
                              if (tk.makerId === actorId) {
                                setPolicyBanner({ tone: 'danger', text: t(locale, 'makerCheckerBlocked') });
                                return;
                              }
                              setConfirmState({ open: true, task: tk, decision: 'APPROVED' });
                            }}
                            className="erp-btn-primary"
                          >
                            {t(locale, 'approve')}
                          </button>
                          <button
                            type="button"
                            disabled={isOffline}
                            onClick={() => setConfirmState({ open: true, task: tk, decision: 'REJECTED' })}
                            className="erp-btn-danger"
                          >
                            {t(locale, 'reject')}
                          </button>
                        </>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {(roleCode === 'HQ_EXEC' ||
            roleCode === 'HR_MANAGER' ||
            roleCode === 'PAYROLL_OFFICER' ||
            roleCode === 'BRANCH_MANAGER') && (
            <div className="pt-4 border-t border-[#D6DFE7] space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#172B3A]">
                  Field-Level Authorization (Employee Compensation)
                </h3>
                <StatusLabel
                  tone={canSeeRestrictedSalary(roleCode) ? 'success' : 'warning'}
                  label={canSeeRestrictedSalary(roleCode) ? t(locale, 'salaryUnmasked') : t(locale, 'salaryRedacted')}
                />
              </div>
              <div className="overflow-x-auto border border-[#D6DFE7] rounded-[6px]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EDF2F6] text-[#465A69]">
                    <tr>
                      <th className="p-2.5 font-semibold">Code</th>
                      <th className="p-2.5 font-semibold">Employee</th>
                      <th className="p-2.5 font-semibold">Phone Mask</th>
                      <th className="p-2.5 font-semibold text-right">Base Salary (XAF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F6] bg-white">
                    {SYNTHETIC_EMPLOYEES.map((emp) => (
                      <tr key={emp.code}>
                        <td className="p-2.5 tabular-nums">{emp.code}</td>
                        <td className="p-2.5 font-medium">{emp.fullName}</td>
                        <td className="p-2.5 tabular-nums">{maskPhoneForRole('+237677112233', roleCode)}</td>
                        <td className="p-2.5 text-right tabular-nums font-semibold">
                          {canSeeRestrictedSalary(roleCode) ? (
                            formatXaf(emp.baseSalaryXaf, locale)
                          ) : (
                            <span className="text-[#7A4600]">{t(locale, 'redactedField')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Scoped Accessible Modules Quick Directory */}
          {readableModules.length > 0 && (
            <div className="pt-4 border-t border-[#D6DFE7] space-y-2">
              <h3 className="text-xs font-bold text-[#172B3A]">
                Authorized Modules for {ws.role} ({readableModules.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {readableModules.slice(0, 12).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onNavigateModulePage(m.id)}
                    className="px-2.5 py-1.5 min-h-[34px] text-xs font-medium bg-[#F6F8FA] hover:bg-[#EAF2FA] border border-[#D6DFE7] rounded-[6px] text-[#172B3A]"
                  >
                    <span className="tabular-nums font-bold text-[#17446B] mr-1">{m.id}</span>
                    <span>{m.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Role Workflow Checklist + Cross-Role Handoff (5 cols) */}
        <section aria-labelledby="workflow-heading" className="lg:col-span-5 erp-panel p-5 space-y-4">
          <h2 id="workflow-heading" className="text-base font-bold text-[#172B3A] border-b border-[#EDF2F6] pb-3">
            {t(locale, 'workflowChecklist')}
          </h2>

          <ol className="space-y-3">
            {ws.workflow.map((wfStep, i) => {
              const stepPageId = 'page_id' in wfStep ? wfStep.page_id : undefined;
              const stepPageRef = stepPageId ?? ('page' in wfStep ? wfStep.page : `STEP-${wfStep.step}`);
              const stepAccess = 'access' in wfStep ? wfStep.access : 'PUBLIC_GATE';
              return (
                <li key={`${wfStep.step}-${stepPageRef}-${i}`} className="erp-panel-muted p-3 space-y-1.5 text-xs">
                  <div className="flex items-start gap-2.5">
                    <input
                      id={`wf-step-${i}`}
                      type="checkbox"
                      checked={Boolean(checkedSteps[i])}
                      onChange={(e) => setCheckedSteps((prev) => ({ ...prev, [i]: e.target.checked }))}
                      className="mt-0.5 w-4 h-4 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`wf-step-${i}`} className="font-semibold text-[#172B3A] cursor-pointer block">
                        <span className="tabular-nums mr-1">{wfStep.step}.</span>
                        {wfStep.instruction}
                      </label>
                      <div className="text-[#465A69] mt-0.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="tabular-nums">{stepPageRef} · {stepAccess}</span>
                        {stepPageId ? (
                          <button
                            type="button"
                            onClick={() => onNavigateModulePage(moduleIdFromPageId(stepPageId), stepPageId)}
                            className="text-[#17446B] font-semibold underline"
                          >
                            {t(locale, 'openModuleAction')} {stepPageId}
                          </button>
                        ) : (
                          onOpenPublicPortal && (
                            <button
                              type="button"
                              onClick={onOpenPublicPortal}
                              className="text-[#17446B] font-semibold underline"
                            >
                              {t(locale, 'openModuleAction')} Public Route
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="erp-panel-muted p-3 space-y-1.5 text-xs">
            <div className="font-semibold text-[#172B3A] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#17446B]" aria-hidden="true" />
              <span>{t(locale, 'crossRoleHandoffLabel')}</span>
            </div>
            <p className="text-[#465A69]">{ws.crossRoleHandoff}</p>
          </div>

          <div className="erp-panel-muted p-3 space-y-1.5 text-xs">
            <div className="font-semibold text-[#A12222] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>{t(locale, 'mandatoryDenialsLabel')}</span>
            </div>
            <p className="text-[#465A69]">{ws.denyExamples}</p>
          </div>
        </section>
      </div>

      {/* Authoritative RBAC & Withheld Policy Matrix for Active Role */}
      <section aria-labelledby="rbac-heading" className="erp-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF2F6] pb-3">
          <div>
            <h2 id="rbac-heading" className="text-base font-bold text-[#172B3A] flex items-center gap-2">
              <LockKeyhole className="w-4 h-4 text-[#17446B]" aria-hidden="true" />
              <span>
                {t(locale, 'rbacInspector')} — {ws.role}
              </span>
            </h2>
            <p className="text-xs text-[#465A69]">
              Click any command below to test PolicyDecisionEngine (Conditional Allow vs Explicitly Withheld vs Offline T2/T3 block).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#176448]">
              Conditional Action Grants ({ws.conditionalActionPermissions.length})
            </h3>
            <div className="max-h-56 overflow-y-auto border border-[#D6DFE7] rounded-[6px] divide-y divide-[#EDF2F6]">
              {ws.conditionalActionPermissions.length === 0 ? (
                <div className="p-3 text-xs text-[#465A69]">
                  No mutation action grants for this read-only/public role.
                </div>
              ) : (
                ws.conditionalActionPermissions.map((perm) => (
                  <div key={perm} className="p-2.5 flex items-center justify-between gap-2 text-xs bg-white">
                    <span className="tabular-nums truncate text-[#172B3A]">{perm}</span>
                    <button
                      type="button"
                      onClick={() => handleTestPermission(perm)}
                      className="px-2.5 py-1 min-h-[32px] border border-[#D6DFE7] rounded-[4px] font-semibold text-[#17446B] hover:bg-[#EAF2FA] shrink-0"
                    >
                      Test Allow
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#A12222]">
              Withheld by UX-SEC-002 Supplement ({ws.withheldActionPermissions.length})
            </h3>
            <div className="max-h-56 overflow-y-auto border border-[#D6DFE7] rounded-[6px] divide-y divide-[#EDF2F6]">
              {ws.withheldActionPermissions.length === 0 ? (
                <div className="p-3 text-xs text-[#465A69]">
                  No parent-candidate grants explicitly withheld for this role.
                </div>
              ) : (
                ws.withheldActionPermissions.map((perm) => (
                  <div key={perm} className="p-2.5 flex items-center justify-between gap-2 text-xs bg-white">
                    <span className="tabular-nums truncate text-[#A12222]">{perm}</span>
                    <button
                      type="button"
                      onClick={() => handleTestPermission(perm)}
                      className="px-2.5 py-1 min-h-[32px] border border-[#E8B8B8] rounded-[4px] font-semibold text-[#A12222] hover:bg-[#FCECEC] shrink-0"
                    >
                      Verify Deny
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <ConfirmActionDialog
        open={confirmState.open}
        title={confirmState.decision === 'APPROVED' ? 'Independent Checker Approval' : 'Reject Workflow Request'}
        objectRef={confirmState.task?.subjectRef || ''}
        branchId={confirmState.task?.branchId || branchId}
        amountXaf={confirmState.task?.amountXaf}
        riskTier="T3_INDEPENDENT_APPROVAL"
        requiresReason={true}
        locale={locale}
        onCancel={() => setConfirmState({ open: false })}
        onConfirm={(reason) => {
          if (confirmState.task && confirmState.decision) {
            onDecideTask(confirmState.task.id, confirmState.decision, reason);
          }
          setConfirmState({ open: false });
        }}
      />
    </div>
  );
};
