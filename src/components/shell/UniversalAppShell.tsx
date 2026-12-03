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
import { probeJavaBackend, BackendConnectionStatus } from '../../api/erpClient';
import { LocaleCode, formatXaf, t } from '../../i18n/translations';
import {
  BackendUnavailableBanner,
  OfflineGateBanner,
} from '../ui/SharedPrimitives';
import { RoleWorkspaceView } from '../workspaces/RoleWorkspaceView';
import { ModulePageRenderer } from '../modules/ModulePageRenderer';
import {
  AgencyPosSurface,
  PublicWebAndCustomerSurface,
  FieldRoleSurface,
  AppSurfaceId,
} from '../surfaces/SurfaceWorkspaces';
import { BackendArchitectureView } from '../spec/BackendArchitectureView';
import {
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  LockKeyhole,
  Bell,
  Wifi,
  WifiOff,
  LayoutDashboard,
} from 'lucide-react';

type ShellRouteMode =
  | { kind: 'ROLE_HOME' }
  | { kind: 'MODULE'; moduleId: string; pageId?: string }
  | { kind: 'SURFACE'; surface: Exclude<AppSurfaceId, 'WEB-ERP'> }
  | { kind: 'BACKEND_ARTIFACTS' };

export const UniversalAppShell: React.FC = () => {
  const [roleCode, setRoleCode] = useState<string>('HQ_EXEC');
  const [branchId, setBranchId] = useState<string>(SYNTHETIC_BRANCHES[0].id);
  const [locale, setLocale] = useState<LocaleCode>('fr-CM');
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showAllModulesForAudit, setShowAllModulesForAudit] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [fieldSurface, setFieldSurface] = useState<
    'CREW-WORKSPACE' | 'LOGISTICS-WORKSPACE' | 'WORKSHOP-WORKSPACE' | 'EMPLOYEE-SELF-SERVICE'
  >('CREW-WORKSPACE');
  const [route, setRoute] = useState<ShellRouteMode>({ kind: 'ROLE_HOME' });
  const [backendStatus, setBackendStatus] = useState<BackendConnectionStatus>('CHECKING');

  const [tasks, setTasks] = useState<WorkflowTaskItem[]>(SYNTHETIC_TASKS);
  const [auditChain, setAuditChain] = useState<AuditChainEntry[]>(INITIAL_AUDIT_CHAIN);
  const [lastSyncIso] = useState<string>('2026-12-03T14:40:00+01:00');

  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    probeJavaBackend().then(setBackendStatus);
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

  const showErpSidebar =
    route.kind === 'ROLE_HOME' || route.kind === 'MODULE' || route.kind === 'BACKEND_ARTIFACTS';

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

  // UX-SEC-002 Section 3 Routing: Role switch aborts pending state & routes to role workspace entry
  const handleRoleSwitch = (nextRole: string) => {
    setRoleCode(nextRole);
    setNotificationsOpen(false);
    setMobileMenuOpen(false);
    recordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${nextRole.toLowerCase()}.demo`,
      role: nextRole,
      command: 'workspace.context.switch',
      decision: 'ALLOW',
      reason: `ACTING_ROLE_${nextRole}_CACHE_CLEARED`,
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
    setTasks((prev) =>
      prev.map((tk) => (tk.id === taskId ? { ...tk, status: 'CLAIMED', version: tk.version + 1 } : tk))
    );
    recordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.demo`,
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
      actor: `${roleCode.toLowerCase()}.demo`,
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
        <div className="p-3 border-b border-[#D6DFE7] space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#465A69] absolute left-2.5 top-3" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t(locale, 'searchPlaceholder')}
              aria-label={t(locale, 'searchPlaceholder')}
              className="erp-input w-full pl-8 pr-8 text-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-2 top-2.5 p-1 text-[#465A69] hover:text-[#172B3A]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs text-[#465A69] cursor-pointer">
            <input
              type="checkbox"
              checked={showAllModulesForAudit}
              onChange={(e) => setShowAllModulesForAudit(e.target.checked)}
              className="w-4 h-4"
            />
            <span>{t(locale, 'showWithheldModules')}</span>
          </label>
        </div>
      )}

      <div className="p-2 border-b border-[#D6DFE7]">
        <button
          type="button"
          onClick={() => {
            setRoute({ kind: 'ROLE_HOME' });
            setMobileMenuOpen(false);
          }}
          className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 rounded-[6px] text-xs font-semibold ${
            route.kind === 'ROLE_HOME'
              ? 'bg-[#17446B] text-white'
              : 'text-[#172B3A] hover:bg-[#EDF2F6]'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!sidebarCollapsed && <span className="truncate">{currentWs.title}</span>}
        </button>
      </div>

      <nav aria-label="Module navigation" className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {SPEC_DATA.navigationGroups.map((grp) => {
          const mods = grp.modules
            .map((id) => SPEC_DATA.modules.find((m) => m.id === id))
            .filter((m): m is NonNullable<typeof m> => Boolean(m))
            .filter((m) => {
              const modPages = SPEC_DATA.pages.filter((p) => p.moduleId === m.id);
              const matchesSearch =
                !q ||
                m.id.toLowerCase().includes(q) ||
                m.name.toLowerCase().includes(q) ||
                modPages.some(
                  (p) =>
                    p.pageId.toLowerCase().includes(q) ||
                    p.title.toLowerCase().includes(q) ||
                    p.route.toLowerCase().includes(q)
                );
              if (!matchesSearch) return false;
              return showAllModulesForAudit || isModuleReadable(m.id);
            });

          if (mods.length === 0) return null;

          return (
            <div key={grp.label} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-2 text-xs font-bold text-[#465A69]">
                  {grp.label}
                </div>
              )}
              <div className="space-y-0.5">
                {mods.map((mod) => {
                  const readable = isModuleReadable(mod.id);
                  const active = route.kind === 'MODULE' && route.moduleId === mod.id;
                  const matchingPage = q
                    ? SPEC_DATA.pages.find(
                        (p) =>
                          p.moduleId === mod.id &&
                          (p.pageId.toLowerCase().includes(q) || p.title.toLowerCase().includes(q))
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
                      title={`${mod.id}: ${mod.name}`}
                      className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-2.5 rounded-[6px] text-xs text-left ${
                        active
                          ? 'bg-[#17446B] text-white font-semibold'
                          : 'text-[#172B3A] hover:bg-[#EDF2F6]'
                      }`}
                    >
                      <span className="truncate">
                        <span className="tabular-nums font-bold mr-1.5">{mod.id}</span>
                        {!sidebarCollapsed && mod.name}
                      </span>
                      {!readable && !sidebarCollapsed && (
                        <LockKeyhole className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      )}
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
    {
      id: 'SPEC',
      label: t(locale, 'navJavaSpec'),
      active: route.kind === 'BACKEND_ARTIFACTS',
      onClick: () => setRoute({ kind: 'BACKEND_ARTIFACTS' }),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#172B3A]">
      <a href="#main-content" className="skip-link">
        {t(locale, 'skipToContent')}
      </a>

      <BackendUnavailableBanner
        status={backendStatus}
        locale={locale}
        onInspectBackend={() => setRoute({ kind: 'BACKEND_ARTIFACTS' })}
      />
      <OfflineGateBanner isOffline={isOffline} locale={locale} lastSyncIso={lastSyncIso} />

      {/* 64px Unified Top Bar */}
      <header className="h-16 bg-white border-b border-[#D6DFE7] px-3 sm:px-4 flex items-center justify-between gap-3 sticky top-0 z-30 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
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
                className="hidden lg:flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D6DFE7] rounded-[6px] hover:bg-[#EDF2F6]"
              >
                {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
            </>
          )}

          {/* Brand Zone: Clean Single Text Wordmark */}
          <button
            type="button"
            onClick={() => setRoute({ kind: 'ROLE_HOME' })}
            className="text-lg font-bold text-[#172B3A] whitespace-nowrap shrink-0 text-left"
          >
            {t(locale, 'appName')}
          </button>
        </div>

        {/* Desktop Surface Tabs */}
        <nav aria-label="Surface navigation" className="hidden lg:flex items-center gap-4 text-xs font-semibold text-[#465A69]">
          {surfaceLinks.map((lnk) => (
            <button
              key={lnk.id}
              type="button"
              onClick={lnk.onClick}
              className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 ${
                lnk.active ? 'border-[#17446B] text-[#172B3A]' : 'border-transparent hover:text-[#172B3A]'
              }`}
            >
              {lnk.label}
            </button>
          ))}
        </nav>

        {/* ScopeSwitcher (37 Roles + 5 Branches), Locale, Offline & Notifications */}
        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label={t(locale, 'actingRole')}
            value={roleCode}
            onChange={(e) => handleRoleSwitch(e.target.value)}
            className="erp-input text-xs font-semibold max-w-[155px] sm:max-w-[185px]"
          >
            {SPEC_DATA.roleWorkspaces.map((rw) => (
              <option key={rw.role} value={rw.role}>
                {rw.role} — {rw.title}
              </option>
            ))}
          </select>

          <select
            aria-label={t(locale, 'branchScope')}
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="hidden sm:block erp-input text-xs font-semibold max-w-[135px]"
          >
            {SYNTHETIC_BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} ({b.city})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLocale(locale === 'fr-CM' ? 'en-CM' : 'fr-CM')}
            aria-label="Switch language FR/EN"
            className="erp-btn-secondary px-2.5 text-xs tabular-nums"
          >
            {locale === 'fr-CM' ? 'FR' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setIsOffline(!isOffline)}
            aria-label="Toggle offline simulation"
            title={isOffline ? 'Switch to online' : 'Test offline lease protection'}
            className={`min-h-[44px] px-2.5 border rounded-[6px] text-xs font-semibold inline-flex items-center gap-1.5 ${
              isOffline
                ? 'bg-[#FCECEC] text-[#A12222] border-[#E8B8B8]'
                : 'bg-white text-[#172B3A] border-[#D6DFE7]'
            }`}
          >
            {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4 text-[#176448]" />}
            <span className="hidden md:inline">{isOffline ? 'Offline' : 'Online'}</span>
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              aria-label="Notifications inbox"
              aria-expanded={notificationsOpen}
              className="min-h-[44px] px-2.5 flex items-center justify-center gap-1 border border-[#D6DFE7] rounded-[6px] bg-white hover:bg-[#EDF2F6]"
            >
              <Bell className="w-4 h-4" />
              {scopedTasks.length > 0 && (
                <span className="tabular-nums text-xs font-bold text-[#17446B]">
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
                  <div className="text-xs font-bold text-[#172B3A]">
                    {t(locale, 'notificationsTitle')} ({roleCode} · {branchId})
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
                  <p className="text-xs text-[#465A69]">{t(locale, 'noNotifications')}</p>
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
                          className="w-full text-left p-2.5 bg-[#F6F8FA] hover:bg-[#EAF2FA] border border-[#D6DFE7] rounded-[6px] text-xs space-y-0.5"
                        >
                          <div className="font-semibold text-[#172B3A]">{tk.title}</div>
                          <div className="text-[#465A69] flex justify-between tabular-nums">
                            <span>{tk.ownerModule} · {tk.subjectRef}</span>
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

      {/* Main Responsive Shell Grid */}
      <div className="flex-1 flex min-w-0">
        {showErpSidebar && (
          <aside
            className={`hidden lg:block shrink-0 transition-all ${
              sidebarCollapsed ? 'w-16' : 'w-[248px]'
            } no-print`}
          >
            <div className="sticky top-16 h-[calc(100vh-4rem)]">{navContent}</div>
          </aside>
        )}

        {showErpSidebar && mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-72 max-w-[85vw] h-full bg-white">{navContent}</div>
            <div
              className="flex-1 bg-[#172B3A]/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Primary Workspace Content */}
        <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="max-w-[1440px] mx-auto space-y-6">
            {/* Compact Mobile Surface Switcher (< lg) */}
            <div className="lg:hidden flex flex-wrap gap-1.5 no-print">
              {surfaceLinks.map((lnk) => (
                <button
                  key={lnk.id}
                  type="button"
                  onClick={lnk.onClick}
                  className={lnk.active ? 'erp-btn-primary text-xs' : 'erp-btn-secondary text-xs'}
                >
                  {lnk.label}
                </button>
              ))}
            </div>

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
                onRecordAudit={recordAudit}
              />
            )}

            {route.kind === 'SURFACE' &&
              (route.surface === 'PUBLIC-WEB' || route.surface === 'CUSTOMER-PWA') && (
                <PublicWebAndCustomerSurface
                  mode={route.surface}
                  locale={locale}
                  onRecordAudit={recordAudit}
                />
              )}

            {route.kind === 'SURFACE' &&
              ['CREW-WORKSPACE', 'LOGISTICS-WORKSPACE', 'WORKSHOP-WORKSPACE', 'EMPLOYEE-SELF-SERVICE'].includes(
                route.surface
              ) && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        'CREW-WORKSPACE',
                        'LOGISTICS-WORKSPACE',
                        'WORKSHOP-WORKSPACE',
                        'EMPLOYEE-SELF-SERVICE',
                      ] as const
                    ).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setFieldSurface(s);
                          setRoute({ kind: 'SURFACE', surface: s });
                        }}
                        className={route.surface === s ? 'erp-btn-primary text-xs' : 'erp-btn-secondary text-xs'}
                      >
                        {s}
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
                    onRecordAudit={recordAudit}
                  />
                </div>
              )}

            {route.kind === 'BACKEND_ARTIFACTS' && <BackendArchitectureView />}
          </div>
        </main>
      </div>
    </div>
  );
};
