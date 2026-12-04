import React, { useState } from 'react';
import {
  WorkflowTaskItem,
  AuditChainEntry,
  EmployeeRecord,
  SYNTHETIC_BRANCHES,
  SYNTHETIC_TRIPS,
  SYNTHETIC_PARCELS,
  SYNTHETIC_EMPLOYEES,
  SYNTHETIC_SYSCOHADA_ACCOUNTS,
} from '../../data/domainSeedData';
import {
  getRoleWorkspace,
  canSeeRestrictedSalary,
  maskPhoneForRole,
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
import { DocumentTemplatePayload } from '../documents/DocumentTemplateModal';
import { Entity360Modal } from '../modules/Entity360Modal';
import {
  ArrowRight,
  Check,
  X,
  Hand,
  ExternalLink,
  UserCheck,
  Eye,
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
  onOpenDocument: (doc: DocumentTemplatePayload) => void;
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
  onOpenDocument,
}) => {
  const ws = getRoleWorkspace(roleCode);
  const [policyBanner, setPolicyBanner] = useState<{ tone: 'success' | 'danger' | 'warning'; text: string } | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeRecord | null>(null);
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

  const branchName = SYNTHETIC_BRANCHES.find((b) => b.id === branchId)?.name || branchId;

  const visibleTasks = tasks.filter(
    (tk) => (tk.assignedRole === roleCode || roleCode === 'AUDITOR') && (isHqScope || tk.branchId === branchId)
  );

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
      return { value: `${SYNTHETIC_TRIPS.length} Departures`, detail: 'Published routes' };
    }
    if (roleCode === 'AUDITOR') {
      return idx === 0
        ? { value: 'Read-Only', detail: 'Audit review scope', tone: 'info' }
        : { value: `${visibleTasks.length} Items`, detail: definition.slice(0, 55) };
    }
    if (low.includes('salary') || low.includes('payroll')) {
      return canSeeRestrictedSalary(roleCode)
        ? { value: formatXaf(totalPayrollAggregate, locale), detail: 'Payroll summary', tone: 'success' }
        : { value: t(locale, 'redactedField'), detail: 'Payroll team only', tone: 'warning' };
    }
    if (low.includes('revenue') || low.includes('cash') || low.includes('ledger') || low.includes('variance') || low.includes('budget')) {
      return { value: formatXaf(totalSyscohadaDebit, locale), detail: definition.slice(0, 60), tone: 'neutral' };
    }
    if (low.includes('parcel') || low.includes('cargo') || low.includes('shipment') || low.includes('delivery')) {
      return { value: `${SYNTHETIC_PARCELS.length} Waybills`, detail: branchName };
    }
    if (low.includes('fuel') || low.includes('emission') || low.includes('co2')) {
      return { value: `${gCo2PerPkm} gCO2e/pkm`, detail: 'Estimated fleet intensity' };
    }
    if (low.includes('seat') || low.includes('trip') || low.includes('dispatch') || low.includes('boarding') || low.includes('fleet')) {
      return { value: `${soldSeats} / ${totalSeats || 0}`, detail: `${branchTrips.length} scheduled departures` };
    }
    return {
      value: `${visibleTasks.length} Pending`,
      detail: definition.slice(0, 60),
    };
  };

  const moduleIdFromPageId = (pageId?: string): string => {
    if (!pageId) return 'M01';
    const match = pageId.match(/^(M\d{2})/i);
    return match ? match[1].toUpperCase() : 'M01';
  };

  const pageTitleFromId = (pageId?: string): string => {
    if (!pageId) return 'Open';
    return SPEC_DATA.pages.find((p) => p.pageId === pageId)?.title || t(locale, 'openModuleAction');
  };

  return (
    <div className="space-y-6">
      <section className="erp-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-sm font-medium text-[#465A69]">
            {isHqScope ? 'All Branches (Headquarters)' : branchName}
          </div>
          <h1 className="text-2xl leading-tight font-bold text-[#172B3A]">{ws.title}</h1>
        </div>

        <div className="text-sm text-[#465A69] tabular-nums shrink-0">
          {formatDoualaDateTime(new Date().toISOString(), locale)}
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

      <section aria-labelledby="quick-actions-heading" className="erp-panel p-5 space-y-3">
        <h2 id="quick-actions-heading" className="text-base font-bold text-[#172B3A]">
          {t(locale, 'quickActions')}
        </h2>
        <div className="flex flex-wrap gap-2.5">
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
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="role-kpis-heading" className="space-y-3">
        <h2 id="role-kpis-heading" className="text-base font-bold text-[#172B3A]">
          {t(locale, 'kpis')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section aria-labelledby="queue-heading" className="lg:col-span-7 erp-panel p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#EDF2F6] pb-3">
            <div>
              <h2 id="queue-heading" className="text-lg font-bold text-[#172B3A]">
                {t(locale, 'urgentQueue')}
              </h2>
              <p className="text-sm text-[#465A69] mt-0.5">{ws.urgentQueue}</p>
            </div>
            <span className="text-sm font-semibold text-[#465A69] tabular-nums shrink-0">
              {visibleTasks.length}
            </span>
          </div>

          {visibleTasks.length === 0 ? (
            <EmptyState
              title={t(locale, 'queueClearTitle')}
              description={branchName}
            />
          ) : (
            <div className="divide-y divide-[#EDF2F6]">
              {visibleTasks.map((tk) => (
                <div key={tk.id} className="py-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-base text-[#172B3A]">{tk.title}</div>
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
                      label={tk.status.replace(/_/g, ' ')}
                    />
                  </div>
                  <div className="text-sm text-[#465A69] flex flex-wrap gap-x-2">
                    <span className="tabular-nums">{tk.subjectRef}</span>
                    <span aria-hidden="true">·</span>
                    <span>Requested by {tk.makerName}</span>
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
                      <button type="button" onClick={() => onClaimTask(tk.id)} className="erp-btn-secondary inline-flex items-center gap-1.5">
                        <Hand className="w-4 h-4" aria-hidden="true" />
                        <span>{t(locale, 'claimTask')}</span>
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
                            className="erp-btn-primary inline-flex items-center gap-1.5"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>{t(locale, 'approve')}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isOffline}
                            onClick={() => setConfirmState({ open: true, task: tk, decision: 'REJECTED' })}
                            className="erp-btn-danger inline-flex items-center gap-1.5"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                            <span>{t(locale, 'reject')}</span>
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
            <div className="pt-4 border-t border-[#D6DFE7] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#172B3A] inline-flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#17446B]" aria-hidden="true" />
                  <span>Staff Directory & 360° Profiles</span>
                </h3>
                <StatusLabel
                  tone={canSeeRestrictedSalary(roleCode) ? 'success' : 'warning'}
                  label={canSeeRestrictedSalary(roleCode) ? t(locale, 'salaryUnmasked') : t(locale, 'salaryRedacted')}
                />
              </div>
              <div className="overflow-x-auto border border-[#D6DFE7] rounded-[6px]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#EDF2F6] text-[#465A69]">
                    <tr>
                      <th className="p-3 font-semibold">Staff</th>
                      <th className="p-3 font-semibold">Role</th>
                      <th className="p-3 font-semibold">Contact</th>
                      <th className="p-3 font-semibold text-right">Base Salary</th>
                      <th className="p-3 font-semibold">360°</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F6] bg-white">
                    {SYNTHETIC_EMPLOYEES.map((emp) => (
                      <tr key={emp.code} className="hover:bg-[#F6F8FA]">
                        <td className="p-3 font-medium">{emp.fullName.replace(' (DEMO)', '')}</td>
                        <td className="p-3">{emp.roleTitle}</td>
                        <td className="p-3 tabular-nums">{maskPhoneForRole('+237677112233', roleCode)}</td>
                        <td className="p-3 text-right tabular-nums font-semibold">
                          {canSeeRestrictedSalary(roleCode) ? (
                            formatXaf(emp.baseSalaryXaf, locale)
                          ) : (
                            <span className="text-[#7A4600]">{t(locale, 'redactedField')}</span>
                          )}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setSelectedEmployee(emp)}
                            className="erp-btn-secondary min-h-[36px] px-2.5 text-xs inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Profile</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <section aria-labelledby="workflow-heading" className="lg:col-span-5 erp-panel p-5 space-y-4">
          <h2 id="workflow-heading" className="text-lg font-bold text-[#172B3A] border-b border-[#EDF2F6] pb-3">
            {t(locale, 'workflowChecklist')}
          </h2>

          <ol className="space-y-3">
            {ws.workflow.map((wfStep, i) => {
              const stepPageId = 'page_id' in wfStep ? wfStep.page_id : undefined;
              return (
                <li key={`${wfStep.step}-${i}`} className="erp-panel-muted p-3.5 space-y-2 text-sm">
                  <div className="flex items-start gap-3">
                    <input
                      id={`wf-step-${i}`}
                      type="checkbox"
                      checked={Boolean(checkedSteps[i])}
                      onChange={(e) => setCheckedSteps((prev) => ({ ...prev, [i]: e.target.checked }))}
                      className="mt-1 w-4 h-4 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <label htmlFor={`wf-step-${i}`} className="font-semibold text-[#172B3A] cursor-pointer block">
                        {wfStep.step}. {wfStep.instruction}
                      </label>
                      {stepPageId ? (
                        <button
                          type="button"
                          onClick={() => onNavigateModulePage(moduleIdFromPageId(stepPageId), stepPageId)}
                          className="text-[#17446B] text-xs font-semibold underline inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t(locale, 'openModuleAction')}: {pageTitleFromId(stepPageId)}</span>
                        </button>
                      ) : (
                        onOpenPublicPortal && (
                          <button
                            type="button"
                            onClick={onOpenPublicPortal}
                            className="text-[#17446B] text-xs font-semibold underline inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t(locale, 'openModuleAction')} Public Portal</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <Entity360Modal
        target={selectedEmployee ? { kind: 'EMPLOYEE', employee: selectedEmployee } : null}
        roleCode={roleCode}
        locale={locale}
        onClose={() => setSelectedEmployee(null)}
        onOpenDocument={onOpenDocument}
      />

      <ConfirmActionDialog
        open={Boolean(confirmState.open)}
        title={confirmState.decision === 'APPROVED' ? 'Confirm Approval' : 'Reject Request'}
        objectRef={confirmState.task?.subjectRef || ''}
        branchId={confirmState.task?.branchId || branchId}
        amountXaf={confirmState.task?.amountXaf}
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
