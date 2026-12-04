import React, { useState, useEffect, useRef } from 'react';
import { SPEC_DATA } from '../../data/generatedSpec';
import {
  SYNTHETIC_BRANCHES,
  SYNTHETIC_TASKS,
  INITIAL_AUDIT_CHAIN,
  WorkflowTaskItem,
  AuditChainEntry,
} from '../../data/domainSeedData';
import { getRoleWorkspace, canRoleReadPage } from '../../auth/rbacEngine';
import {
  clearInMemorySession,
  completePkceCallback,
  getAccessToken,
  getOidcConfig,
  startPkceLogin,
} from '../../auth/oidcClient';
import {
  BackendConnectionStatus,
  claimWorkspaceTask,
  probeJavaBackend,
  switchWorkspaceContext,
} from '../../api/erpClient';
import { LocaleCode, formatXaf, t } from '../../i18n/translations';
import { FeedbackBanner, OfflineGateBanner } from '../ui/SharedPrimitives';
import { RoleWorkspaceView } from '../workspaces/RoleWorkspaceView';
import { ModulePageRenderer } from '../modules/ModulePageRenderer';
import {
  AgencyPosSurface,
  PublicWebAndCustomerSurface,
  FieldRoleSurface,
  AppSurfaceId,
} from '../surfaces/SurfaceWorkspaces';
import {
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  LayoutDashboard,
  KeyRound,
  LogOut,
} from 'lucide-react';

type ShellRouteMode =
  | { kind: 'ROLE_HOME' }
  | { kind: 'MODULE'; moduleId: string; pageId?: string }
  | { kind: 'SURFACE'; surface: Exclude<AppSurfaceId, 'WEB-ERP'> };

export const UniversalAppShell: React.FC = () => {
  const [roleCode, setRoleCode] = useState<string>('HQ_EXEC');
  const [branchId, setBranchId] = useState<string>(SYNTHETIC_BRANCHES[0].id);
  const [locale, setLocale] = useState<LocaleCode>('fr-CM');
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [fieldSurface, setFieldSurface] = useState<
    'CREW-WORKSPACE' | 'LOGISTICS-WORKSPACE' | 'WORKSHOP-WORKSPACE' | 'EMPLOYEE-SELF-SERVICE'
  >('CREW-WORKSPACE');
  const [route, setRoute] = useState<ShellRouteMode>({ kind: 'ROLE_HOME' });
  const [backendStatus, setBackendStatus] = useState<BackendConnectionStatus>('CHECKING');
  const [oidcNotice, setOidcNotice] = useState<{ tone: 'info' | 'warning' | 'success'; text: string } | null>(null);
  const [oidcAuthenticated, setOidcAuthenticated] = useState<boolean>(() => Boolean(getAccessToken()));

  const [tasks, setTasks] = useState<WorkflowTaskItem[]>(SYNTHETIC_TASKS);
  const [auditChain, setAuditChain] = useState<AuditChainEntry[]>(INITIAL_AUDIT_CHAIN);
  const [lastSyncIso, setLastSyncIso] = useState<string>(() => new Date().toISOString());

  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOnline = () => {
      setIsOffline(false);
      setLastSyncIso(new Date().toISOString());
      void probeJavaBackend().then(setBackendStatus);
    };
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      completePkceCallback(code).then((res) => {
        window.history.replaceState({}, document.title, window.location.pathname);
        if (res.ok) {
          setOidcAuthenticated(true);
          setOidcNotice({ tone: 'success', text: 'Signed in securely.' });
        } else {
          setOidcNotice({ tone: 'warning', text: res.error || 'Sign-in could not be completed.' });
        }
        void probeJavaBackend().then(setBackendStatus);
      });
    } else {
      void probeJavaBackend().then(setBackendStatus);
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [notificationsOpen]);

  const currentWs = getRoleWorkspace(roleCode);
  const currentActorId = `USER-${roleCode}-01`;

  const showErpSidebar = route.kind === 'ROLE_HOME' || route.kind === 'MODULE';

  const scopedTasks = tasks.filter(
    (tk) =>
      (tk.assignedRole === roleCode || roleCode === 'AUDITOR') &&
      (currentWs.scopeContract.includes('HQ') || roleCode === 'AUDITOR' || tk.branchId === branchId) &&
      (tk.status === 'OPEN' || tk.status === 'PENDING_APPROVAL' || tk.status === 'CLAIMED')
  );

  const recordAudit = (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => {
    setAuditChain((prev) => [
      {
        ...entry,
        seq: prev.length + 1,
        digest: `${Date.now().toString(16)}a84f92c1`,
        timestampIso: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleRoleSwitch = (nextRole: string) => {
    setRoleCode(nextRole);
    setNotificationsOpen(false);
    setMobileMenuOpen(false);
    if (backendStatus === 'JAVA_CONNECTED') {
      void switchWorkspaceContext(nextRole, branchId);
    }
    recordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${nextRole.toLowerCase()}.user`,
      role: nextRole,
      command: 'workspace.context.switch',
      decision: 'ALLOW',
      reason: `ROLE_SWITCH_${nextRole}`,
    });

    if (nextRole === 'PUBLIC') {
      setRoute({ kind: 'SURFACE', surface: 'PUBLIC-WEB' });
    } else if (nextRole === 'CUSTOMER') {
      setRoute({ kind: 'SURFACE', surface: 'CUSTOMER-PWA' });
    } else if (nextRole === 'CASHIER') {
      setRoute({ kind: 'SURFACE', surface: 'AGENCY-POS' });
    } else if (nextRole === 'DRIVER' || nextRole === 'CONDUCTOR') {
      setFieldSurface('CREW-WORKSPACE');
      setRoute({ kind: 'SURFACE', surface: 'CREW-WORKSPACE' });
    } else if (nextRole === 'MECHANIC' || nextRole === 'WORKSHOP_MANAGER') {
      setFieldSurface('WORKSHOP-WORKSPACE');
      setRoute({ kind: 'SURFACE', surface: 'WORKSHOP-WORKSPACE' });
    } else if (['PARCEL_OFFICER', 'WAREHOUSE_OFFICER', 'DELIVERY_AGENT', 'CARGO_MANAGER'].includes(nextRole)) {
      setFieldSurface('LOGISTICS-WORKSPACE');
      setRoute({ kind: 'SURFACE', surface: 'LOGISTICS-WORKSPACE' });
    } else if (nextRole === 'EMPLOYEE') {
      setFieldSurface('EMPLOYEE-SELF-SERVICE');
      setRoute({ kind: 'SURFACE', surface: 'EMPLOYEE-SELF-SERVICE' });
    } else {
      setRoute({ kind: 'ROLE_HOME' });
    }
  };

  const handleClaimTask = (taskId: string) => {
    const currentTask = tasks.find((tk) => tk.id === taskId);
    if (backendStatus === 'JAVA_CONNECTED' && currentTask) {
      void claimWorkspaceTask(taskId, currentTask.version);
    }
    setTasks((prev) =>
      prev.map((tk) => (tk.id === taskId ? { ...tk, status: 'CLAIMED', version: tk.version + 1 } : tk))
    );
    recordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.user`,
      role: roleCode,
      command: 'workspace.tasks.claim',
      decision: 'ALLOW',
      reason: `CLAIMED_${taskId}`,
    });
  };

  const handleDecideTask = (taskId: string, decision: 'APPROVED' | 'REJECTED', reason: string) => {
    setTasks((prev) =>
      prev.map((tk) => (tk.id === taskId ? { ...tk, status: decision, version: tk.version + 1 } : tk))
    );
    recordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.user`,
      role: roleCode,
      command: `authorization.approval.${decision.toLowerCase()}`,
      decision: 'ALLOW',
      reason,
    });
  };

  const isModuleReadable = (modId: string) => {
    const pagesInMod = SPEC_DATA.pages.filter((p) => p.moduleId === modId);
    return pagesInMod.some((p) => canRoleReadPage(roleCode, p.pageId, p.readPermission));
  };

  const q = searchTerm.trim().toLowerCase();

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#D6DFE7]">
      {!sidebarCollapsed && (
        <div className="p-3.5 border-b border-[#D6DFE7]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#465A69] absolute left-3 top-3.5" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t(locale, 'searchPlaceholder')}
              aria-label={t(locale, 'searchPlaceholder')}
              className="erp-input w-full pl-9 pr-9 text-sm"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-3 p-1 text-[#465A69] hover:text-[#172B3A]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-2.5 border-b border-[#D6DFE7]">
        <button
          type="button"
          onClick={() => {
            setRoute({ kind: 'ROLE_HOME' });
            setMobileMenuOpen(false);
          }}
          className={`w-full min-h-[48px] flex items-center gap-3 px-3 rounded-[6px] text-sm font-semibold ${
            route.kind === 'ROLE_HOME'
              ? 'bg-[#17446B] text-white'
              : 'text-[#172B3A] hover:bg-[#EDF2F6]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 shrink-0" aria-hidden="true" />
          {!sidebarCollapsed && <span className="truncate">{currentWs.title}</span>}
        </button>
      </div>

      <nav aria-label="Workspace modules" className="flex-1 overflow-y-auto p-3 space-y-5">
        {SPEC_DATA.navigationGroups.map((grp) => {
          const mods = grp.modules
            .map((id) => SPEC_DATA.modules.find((m) => m.id === id))
            .filter((m): m is NonNullable<typeof m> => Boolean(m))
            .filter((m) => {
              if (!isModuleReadable(m.id)) return false;
              if (!q) return true;
              const modPages = SPEC_DATA.pages.filter((p) => p.moduleId === m.id);
              return (
                m.name.toLowerCase().includes(q) ||
                modPages.some(
                  (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.route.toLowerCase().includes(q)
                )
              );
            });

          if (mods.length === 0) return null;

          return (
            <div key={grp.label} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2.5 text-xs font-bold text-[#465A69]">
                  {grp.label}
                </div>
              )}
              <div className="space-y-0.5">
                {mods.map((mod) => {
                  const active = route.kind === 'MODULE' && route.moduleId === mod.id;
                  const matchingPage = q
                    ? SPEC_DATA.pages.find(
                        (p) =>
                          p.moduleId === mod.id &&
                          p.title.toLowerCase().includes(q)
                      )
                    : undefined;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        setRoute({ kind: 'MODULE', moduleId: mod.id, pageId: matchingPage?.pageId });
                        setMobileMenuOpen(false);
                      }}
                      title={mod.name}
                      className={`w-full min-h-[44px] flex items-center px-3 rounded-[6px] text-sm text-left ${
                        active
                          ? 'bg-[#17446B] text-white font-semibold'
                          : 'text-[#172B3A] hover:bg-[#EDF2F6]'
                      }`}
                    >
                      <span className="truncate">{sidebarCollapsed ? mod.name.slice(0, 2) : mod.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );

  const surfaceLinks: {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'STAFF',
      label: t(locale, 'navStaffErp'),
      active: route.kind === 'ROLE_HOME' || route.kind === 'MODULE',
      onClick: () => setRoute({ kind: 'ROLE_HOME' }),
    },
    {
      id: 'POS',
      label: t(locale, 'navAgencyPos'),
      active: route.kind === 'SURFACE' && route.surface === 'AGENCY-POS',
      onClick: () => setRoute({ kind: 'SURFACE', surface: 'AGENCY-POS' }),
    },
    {
      id: 'PUBLIC',
      label: t(locale, 'navPublicWeb'),
      active: route.kind === 'SURFACE' && route.surface === 'PUBLIC-WEB',
      onClick: () => setRoute({ kind: 'SURFACE', surface: 'PUBLIC-WEB' }),
    },
    {
      id: 'CUSTOMER',
      label: t(locale, 'navCustomerPwa'),
      active: route.kind === 'SURFACE' && route.surface === 'CUSTOMER-PWA',
      onClick: () => setRoute({ kind: 'SURFACE', surface: 'CUSTOMER-PWA' }),
    },
    {
      id: 'FIELD',
      label: t(locale, 'navTaskShells'),
      active:
        route.kind === 'SURFACE' &&
        ['CREW-WORKSPACE', 'LOGISTICS-WORKSPACE', 'WORKSHOP-WORKSPACE', 'EMPLOYEE-SELF-SERVICE'].includes(route.surface),
      onClick: () => setRoute({ kind: 'SURFACE', surface: fieldSurface }),
    },
  ];

  const fieldTabs: { id: 'CREW-WORKSPACE' | 'LOGISTICS-WORKSPACE' | 'WORKSHOP-WORKSPACE' | 'EMPLOYEE-SELF-SERVICE'; label: string }[] = [
    { id: 'CREW-WORKSPACE', label: 'Crew Duty' },
    { id: 'LOGISTICS-WORKSPACE', label: 'Parcel & Warehouse' },
    { id: 'WORKSHOP-WORKSPACE', label: 'Workshop & Garage' },
    { id: 'EMPLOYEE-SELF-SERVICE', label: 'My Profile & Leave' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#172B3A]">
      <a href="#main-content" className="skip-link">
        {t(locale, 'skipToContent')}
      </a>

      <OfflineGateBanner isOffline={isOffline} locale={locale} lastSyncIso={lastSyncIso} />

      <header className="min-h-[76px] bg-white border-b border-[#D6DFE7] px-4 sm:px-6 py-2 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
        <div className="flex items-center gap-3 min-w-0">
          {showErpSidebar && (
            <>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation drawer"
                className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#D6DFE7] rounded-[6px]"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label="Collapse sidebar"
                className="hidden lg:flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#D6DFE7] rounded-[6px] hover:bg-[#EDF2F6]"
              >
                {sidebarCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setRoute({ kind: 'ROLE_HOME' })}
            className="text-xl font-bold text-[#172B3A] whitespace-nowrap shrink-0 text-left"
          >
            {t(locale, 'appName')}
          </button>
        </div>

        <nav aria-label="Surface navigation" className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#465A69]">
          {surfaceLinks.map((lnk) => (
            <button
              key={lnk.id}
              type="button"
              onClick={lnk.onClick}
              className={`whitespace-nowrap shrink-0 py-2 border-b-2 ${
                lnk.active ? 'border-[#17446B] text-[#172B3A]' : 'border-transparent hover:text-[#172B3A]'
              }`}
            >
              {lnk.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            aria-label={t(locale, 'actingRole')}
            value={roleCode}
            onChange={(e) => handleRoleSwitch(e.target.value)}
            className="erp-input text-sm font-semibold max-w-[170px] sm:max-w-[220px]"
          >
            {SPEC_DATA.roleWorkspaces.map((rw) => (
              <option key={rw.role} value={rw.role}>
                {rw.title}
              </option>
            ))}
          </select>

          <select
            aria-label={t(locale, 'branchScope')}
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="hidden xl:block erp-input text-sm font-semibold max-w-[175px]"
          >
            {SYNTHETIC_BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.city}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLocale(locale === 'fr-CM' ? 'en-CM' : 'fr-CM')}
            aria-label="Switch language FR/EN"
            className="erp-btn-secondary px-3 text-sm tabular-nums"
          >
            {locale === 'fr-CM' ? 'FR' : 'EN'}
          </button>

          <button
            type="button"
            onClick={async () => {
              if (oidcAuthenticated) {
                clearInMemorySession();
                setOidcAuthenticated(false);
                setOidcNotice({ tone: 'info', text: 'Signed out.' });
                return;
              }
              const res = await startPkceLogin();
              if (!res.redirected && res.error) {
                setOidcNotice({ tone: 'warning', text: res.error });
              }
            }}
            aria-label={oidcAuthenticated ? 'Sign out' : 'Sign in'}
            title={getOidcConfig().configured ? 'Sign in' : 'SSO sign-in'}
            className="hidden sm:inline-flex min-h-[48px] px-3 border border-[#D6DFE7] rounded-[6px] bg-white hover:bg-[#EDF2F6] text-sm font-semibold items-center gap-2 text-[#172B3A]"
          >
            {oidcAuthenticated ? <LogOut className="w-4 h-4 text-[#176448]" /> : <KeyRound className="w-4 h-4" />}
            <span className="hidden 2xl:inline">{oidcAuthenticated ? 'Sign Out' : 'Sign In'}</span>
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              aria-label="Notifications inbox"
              aria-expanded={notificationsOpen}
              className="min-h-[48px] px-3 flex items-center justify-center gap-1.5 border border-[#D6DFE7] rounded-[6px] bg-white hover:bg-[#EDF2F6]"
            >
              <Bell className="w-4 h-4" />
              {scopedTasks.length > 0 && (
                <span className="tabular-nums text-sm font-bold text-[#17446B]">
                  {scopedTasks.length}
                </span>
              )}
            </button>
            {notificationsOpen && (
              <div
                role="region"
                aria-label={t(locale, 'notificationsTitle')}
                className="absolute right-0 mt-2 w-80 bg-white border border-[#D6DFE7] rounded-[8px] p-4 z-50 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#EDF2F6] pb-2">
                  <div className="text-sm font-bold text-[#172B3A]">
                    {t(locale, 'notificationsTitle')}
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="text-[#465A69] hover:text-[#172B3A]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {scopedTasks.length === 0 ? (
                  <p className="text-sm text-[#465A69]">{t(locale, 'noNotifications')}</p>
                ) : (
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {scopedTasks.map((tk) => (
                      <li key={tk.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            setRoute({ kind: 'MODULE', moduleId: tk.ownerModule });
                          }}
                          className="w-full text-left p-3 bg-[#F6F8FA] hover:bg-[#EAF2FA] border border-[#D6DFE7] rounded-[6px] text-sm space-y-1"
                        >
                          <div className="font-semibold text-[#172B3A]">{tk.title}</div>
                          <div className="text-[#465A69] text-xs flex justify-between tabular-nums">
                            <span>{tk.subjectRef}</span>
                            {tk.amountXaf && <span>{formatXaf(tk.amountXaf, locale)}</span>}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-w-0">
        {showErpSidebar && (
          <aside
            className={`hidden lg:block shrink-0 transition-all ${
              sidebarCollapsed ? 'w-16' : 'w-[288px]'
            } no-print`}
          >
            <div className="sticky top-[76px] h-[calc(100vh-76px)]">{navContent}</div>
          </aside>
        )}

        {showErpSidebar && mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-80 max-w-[85vw] h-full bg-white">{navContent}</div>
            <div
              className="flex-1 bg-[#172B3A]/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
          </div>
        )}

        <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="max-w-[1440px] mx-auto space-y-6">
            <div className="lg:hidden flex flex-wrap gap-2 no-print">
              {surfaceLinks.map((lnk) => (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={lnk.onClick}
                  className={lnk.active ? 'erp-btn-primary text-sm' : 'erp-btn-secondary text-sm'}
                >
                  {lnk.label}
                </button>
              ))}
            </div>

            {oidcNotice && (
              <FeedbackBanner
                tone={oidcNotice.tone}
                text={oidcNotice.text}
                dismissLabel={t(locale, 'dismiss')}
                onDismiss={() => setOidcNotice(null)}
              />
            )}

            {route.kind === 'ROLE_HOME' && (
              <RoleWorkspaceView
                roleCode={roleCode}
                branchId={branchId}
                actorId={currentActorId}
                locale={locale}
                isOffline={isOffline}
                tasks={tasks}
                onClaimTask={handleClaimTask}
                onDecideTask={handleDecideTask}
                onNavigateModulePage={(moduleId, pageId) =>
                  setRoute({ kind: 'MODULE', moduleId, pageId })
                }
                onOpenPublicPortal={() => setRoute({ kind: 'SURFACE', surface: 'PUBLIC-WEB' })}
                onRecordAudit={recordAudit}
              />
            )}

            {route.kind === 'MODULE' && (
              <ModulePageRenderer
                moduleId={route.moduleId}
                initialPageId={route.pageId}
                roleCode={roleCode}
                branchId={branchId}
                locale={locale}
                isOffline={isOffline}
                backendStatus={backendStatus}
                auditChain={auditChain}
                onBack={() => setRoute({ kind: 'ROLE_HOME' })}
                onRecordAudit={recordAudit}
              />
            )}

            {route.kind === 'SURFACE' && route.surface === 'AGENCY-POS' && (
              <AgencyPosSurface
                branchId={branchId}
                roleCode={roleCode}
                locale={locale}
                isOffline={isOffline}
                backendStatus={backendStatus}
                onRecordAudit={recordAudit}
              />
            )}

            {route.kind === 'SURFACE' &&
              (route.surface === 'PUBLIC-WEB' || route.surface === 'CUSTOMER-PWA') && (
                <PublicWebAndCustomerSurface
                  mode={route.surface}
                  locale={locale}
                  backendStatus={backendStatus}
                  onRecordAudit={recordAudit}
                />
              )}

            {route.kind === 'SURFACE' &&
              ['CREW-WORKSPACE', 'LOGISTICS-WORKSPACE', 'WORKSHOP-WORKSPACE', 'EMPLOYEE-SELF-SERVICE'].includes(
                route.surface
              ) && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {fieldTabs.map((tb) => (
                      <button
                        key={tb.id}
                        type="button"
                        onClick={() => {
                          setFieldSurface(tb.id);
                          setRoute({ kind: 'SURFACE', surface: tb.id });
                        }}
                        className={route.surface === tb.id ? 'erp-btn-primary' : 'erp-btn-secondary'}
                      >
                        {tb.label}
                      </button>
                    ))}
                  </div>
                  <FieldRoleSurface
                    surface={
                      route.surface as
                        | 'CREW-WORKSPACE'
                        | 'LOGISTICS-WORKSPACE'
                        | 'WORKSHOP-WORKSPACE'
                        | 'EMPLOYEE-SELF-SERVICE'
                    }
                    locale={locale}
                    roleCode={roleCode}
                    backendStatus={backendStatus}
                    onRecordAudit={recordAudit}
                  />
                </div>
              )}
          </div>
        </main>
      </div>
    </div>
  );
};
