export type LocaleCode = 'fr-CM' | 'en-CM';

export function formatXaf(amount: number, locale: LocaleCode = 'fr-CM'): string {
  // XAF has zero fractional minor units per ISO 4217 & UX-SEC-002
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat(locale === 'fr-CM' ? 'fr-FR' : 'en-GB', {
    maximumFractionDigits: 0,
  }).format(rounded);
  return `${formatted} XAF`;
}

export function formatDoualaDateTime(iso: string, locale: LocaleCode = 'fr-CM'): string {
  try {
    return new Intl.DateTimeFormat(locale === 'fr-CM' ? 'fr-FR' : 'en-GB', {
      timeZone: 'Africa/Douala',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const TRANSLATIONS: Record<LocaleCode, Record<string, string>> = {
  'fr-CM': {
    appName: 'CamTransport ERP',
    skipToContent: 'Aller au contenu principal',
    previewBannerTitle: 'Mode Aperçu Développement — Backend Java 21 / PostgreSQL non connecté dans le navigateur',
    previewBannerBody:
      'Les contrôles RBAC, flux et matrices reflètent les spécifications SRS-001 et UX-SEC-002 avec données synthétiques isolées. Aucune écriture production n\'est simulée.',
    offlineMode: 'Hors ligne (Baux signés uniquement)',
    onlineMode: 'Synchronisé',
    actingRole: 'Rôle actif',
    branchScope: 'Agence / Périmètre',
    quickActions: 'Actions rapides',
    urgentQueue: 'File prioritaire & Approbations',
    kpis: 'Indicateurs clés',
    workflowChecklist: 'Étapes du processus métier',
    rbacInspector: 'Politique RBAC & Séparation des tâches',
    modulesDirectory: 'Catalogue des 45 modules',
    searchPlaceholder: 'Rechercher module, page ou route...',
    backToWorkspace: 'Retour au poste de travail',
    claimTask: 'Prendre en charge',
    approve: 'Approuver (Contrôleur)',
    reject: 'Rejeter',
    makerCheckerBlocked: 'Séparation des tâches : l\'initiateur ne peut pas valider sa propre demande.',
    withheldLabel: 'Action refusée par le supplément UX-SEC-002',
    offlineBlockedLabel: 'Bloqué hors ligne (commande T2/T3)',
    pspBlockedLabel:
      'Adaptateur MTN MoMo / Orange Money désactivé sans identifiants opérateur vérifiés (HTTP 503)',
    noData: 'Aucun enregistrement éligible dans ce périmètre.',
    loading: 'Chargement sécurisé du contexte...',
    redactedField: 'MASQUÉ (Classification restreinte)',
    printDuplicate: 'COPIE DUPLICATA',
    navStaffErp: 'ERP Interne',
    navAgencyPos: 'Guichet POS',
    navPublicWeb: 'Portail Public',
    navCustomerPwa: 'Espace Client',
    navTaskShells: 'Postes Terrain',
    navJavaSpec: 'Spec Java & SQL',
    showWithheldModules: 'Afficher les modules refusés (45)',
    scopeContractLabel: 'Contrat de périmètre',
    branchBindingLabel: 'Agence liée',
    crossRoleHandoffLabel: 'Règle de transfert inter-rôles',
    mandatoryDenialsLabel: 'Refus obligatoires',
    dismiss: 'Fermer',
    cancel: 'Annuler',
    confirmExecute: 'Confirmer et exécuter',
    notificationsTitle: 'Notifications ciblées',
    noNotifications: 'Aucune tâche ouverte dans votre périmètre actif.',
    queueClearTitle: 'File vide pour ce périmètre',
    salaryUnmasked: 'Salaire visible',
    salaryRedacted: 'Salaire masqué',
    inspectBackendBtn: 'Artefacts Java 21 / SQL',
    openModuleAction: 'Ouvrir',
    fieldSchemaTitle: 'Champs autorisés de la page',
    pageCommandsTitle: 'Commandes autorisées & gardées',
    officialReportsTitle: 'Rapports officiels du module',
    stateWorkflowsTitle: 'Machines à états du module',
    technicalEntitiesToggle: 'Inspecter les entités PostgreSQL & colonnes SRS-001',
  },
  'en-CM': {
    appName: 'CamTransport ERP',
    skipToContent: 'Skip to main content',
    previewBannerTitle: 'Development Preview Mode — Java 21 / PostgreSQL Backend Unavailable in Browser Sandbox',
    previewBannerBody:
      'RBAC controls, workflows and matrices run against authoritative SRS-001 & UX-SEC-002 specs with isolated synthetic data. No live production persistence is simulated.',
    offlineMode: 'Offline Mode (Signed Leases Only)',
    onlineMode: 'Connected',
    actingRole: 'Acting role',
    branchScope: 'Branch / Scope',
    quickActions: 'Quick actions',
    urgentQueue: 'Priority queue & Approvals',
    kpis: 'Key operational metrics',
    workflowChecklist: 'Operational workflow steps',
    rbacInspector: 'RBAC Policy & Separation of Duties',
    modulesDirectory: '45 Modules Catalogue',
    searchPlaceholder: 'Search module, page ID, or route...',
    backToWorkspace: 'Back to role workspace',
    claimTask: 'Claim task',
    approve: 'Approve (Checker)',
    reject: 'Reject',
    makerCheckerBlocked: 'Separation of Duties: maker cannot approve own request.',
    withheldLabel: 'Withheld by UX-SEC-002 supplement',
    offlineBlockedLabel: 'Blocked in offline mode (T2/T3 command)',
    pspBlockedLabel:
      'MTN MoMo / Orange Money adapter fail-closed without verified credentials (HTTP 503)',
    noData: 'No eligible records within active scope.',
    loading: 'Loading authorized workspace context...',
    redactedField: 'REDACTED (Restricted classification)',
    printDuplicate: 'DUPLICATE RECEIPT COPY',
    navStaffErp: 'Staff ERP',
    navAgencyPos: 'Agency POS',
    navPublicWeb: 'Public Web',
    navCustomerPwa: 'Customer PWA',
    navTaskShells: 'Task Shells',
    navJavaSpec: 'Java & SQL Spec',
    showWithheldModules: 'Show withheld/denied modules (45)',
    scopeContractLabel: 'Scope contract',
    branchBindingLabel: 'Branch binding',
    crossRoleHandoffLabel: 'Cross-role handoff rule',
    mandatoryDenialsLabel: 'Mandatory denial examples',
    dismiss: 'Dismiss',
    cancel: 'Cancel',
    confirmExecute: 'Confirm & Execute',
    notificationsTitle: 'Scoped notifications',
    noNotifications: 'No open tasks in your active scope.',
    queueClearTitle: 'Queue clear for active scope',
    salaryUnmasked: 'Salary Unmasked',
    salaryRedacted: 'Salary Redacted',
    inspectBackendBtn: 'Java 21 / SQL Artifacts',
    openModuleAction: 'Open',
    fieldSchemaTitle: 'Authoritative page fields',
    pageCommandsTitle: 'Permitted & guarded page commands',
    officialReportsTitle: 'Official module reports',
    stateWorkflowsTitle: 'Authoritative state workflows',
    technicalEntitiesToggle: 'Inspect bounded PostgreSQL entities & columns (SRS-001)',
  },
};

export function t(locale: LocaleCode, key: string): string {
  return TRANSLATIONS[locale][key] || TRANSLATIONS['en-CM'][key] || key;
}
