import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  ComputedSyscohadaStatements,
  HISTORICAL_MONTHLY_FINANCE_2026,
  SyscohadaGlAccount,
  SyscohadaJournalEntry,
} from '../../data/syscohadaData';
import { AuditChainEntry } from '../../data/domainSeedData';
import { LocaleCode, formatXaf } from '../../i18n/translations';
import { AgencyLetterheadConfig, MetricCard, StatusLabel } from '../ui/SharedPrimitives';
import { DocumentTemplatePayload } from '../documents/DocumentTemplateModal';
import {
  GeneratedDocumentRecord,
  buildBilanPdfDocument,
  buildCashFlowPdfDocument,
  generateBrandedPdf,
} from '../../services/documentGeneratorService';
import {
  exportCompleteSyscohadaExcelPack,
  exportStatementCsv,
} from '../../utils/documentExporters';
import {
  BarChart3,
  Calendar,
  FileDown,
  FileSpreadsheet,
  Printer,
  TrendingUp,
} from 'lucide-react';

export type DashboardTimeGranularity = 'monthly' | 'quarterly' | 'annual';

export interface FinancialDashboardProps {
  statements: ComputedSyscohadaStatements;
  accounts: SyscohadaGlAccount[];
  journals: SyscohadaJournalEntry[];
  auditChain: AuditChainEntry[];
  locale: LocaleCode;
  letterhead: AgencyLetterheadConfig;
  onOpenDocument: (doc: DocumentTemplatePayload) => void;
  onDocumentGenerated?: (rec: GeneratedDocumentRecord) => void;
}

interface AggregatedFinancePoint {
  periodLabel: string;
  revenue: number;
  expenses: number;
  ebitda: number;
  netIncome: number;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  closingCash: number;
  totalAssets: number;
  equity: number;
  liabilities: number;
}

const BRANCH_FACTORS: Record<string, { label: string; weight: number }> = {
  ALL: { label: 'Consolidé (Toutes Agences)', weight: 1.0 },
  'YAO-MVA': { label: 'Yaoundé Mvan Hub', weight: 0.43 },
  'DLA-AKW': { label: 'Douala Akwa Terminal', weight: 0.36 },
  'BAF-CEN': { label: 'Bafoussam Centre', weight: 0.13 },
  'KRI-COA': { label: 'Kribi Coastal', weight: 0.08 },
};

const formatCompact = (val: number): string => {
  if (Math.abs(val) >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)}Md`;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
};

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  statements,
  accounts,
  journals,
  auditChain,
  locale,
  letterhead,
  onOpenDocument,
  onDocumentGenerated,
}) => {
  const [granularity, setGranularity] = useState<DashboardTimeGranularity>('monthly');
  const [branchScope, setBranchScope] = useState<string>('ALL');
  const [monthFromIdx, setMonthFromIdx] = useState<number>(0);
  const [monthToIdx, setMonthToIdx] = useState<number>(11);

  const weight = BRANCH_FACTORS[branchScope]?.weight ?? 1.0;

  // 1. Base monthly series anchored to live SYSCOHADA statements
  const monthlySeries = useMemo<AggregatedFinancePoint[]>(() => {
    const baseEquity = Math.round((statements.bilanPassif.find((b) => b.ref === 'CP')?.netXaf || 245000000) * 0.84);
    const baseDebt = Math.round((statements.bilanPassif.find((b) => b.ref === 'DA')?.netXaf || 78000000) * 1.1);
    let accumNet = 0;

    return HISTORICAL_MONTHLY_FINANCE_2026.map((m, idx) => {
      const revenue = Math.round((m.passengerRevXaf + m.parcelRevXaf) * weight);
      const opex = Math.round((m.fuelCostXaf + m.payrollCostXaf + m.maintenanceCostXaf + m.otherOpexXaf) * weight);
      const dep = Math.round(m.depreciationXaf * weight);
      const ebitda = revenue - opex;
      const taxAndFin = Math.round(Math.max(0, (ebitda - dep) * 0.22));
      const netIncome = ebitda - dep - taxAndFin;
      accumNet += netIncome;

      const operatingCashFlow = Math.round(ebitda - taxAndFin * 0.65);
      const investingCashFlow = idx === 3 || idx === 8 ? Math.round(-6800000 * weight) : Math.round(-1150000 * weight);
      const financingCashFlow = Math.round(-1450000 * weight);
      const closingCash = Math.round(m.closingCashXaf * weight);

      const equity = Math.round(baseEquity * weight) + accumNet;
      const liabilities = Math.max(
        Math.round(18000000 * weight),
        Math.round((baseDebt - idx * 1400000 + 30500000) * weight)
      );
      const totalAssets = equity + liabilities;

      return {
        periodLabel: m.monthLabel,
        revenue,
        expenses: opex + dep + taxAndFin,
        ebitda,
        netIncome,
        operatingCashFlow,
        investingCashFlow,
        financingCashFlow,
        closingCash,
        totalAssets,
        equity,
        liabilities,
      };
    });
  }, [statements, weight]);

  // 2. Dynamic aggregation according to dropdown: monthly | quarterly | annual
  const chartSeries = useMemo<AggregatedFinancePoint[]>(() => {
    if (granularity === 'monthly') {
      const s = Math.min(monthFromIdx, monthToIdx);
      const e = Math.max(monthFromIdx, monthToIdx);
      return monthlySeries.slice(s, e + 1);
    }

    if (granularity === 'quarterly') {
      const quarters = [
        { label: 'T1 2026', slice: monthlySeries.slice(0, 3) },
        { label: 'T2 2026', slice: monthlySeries.slice(3, 6) },
        { label: 'T3 2026', slice: monthlySeries.slice(6, 9) },
        { label: 'T4 2026', slice: monthlySeries.slice(9, 12) },
      ];
      return quarters.map((q) => {
        const last = q.slice[q.slice.length - 1];
        return {
          periodLabel: q.label,
          revenue: q.slice.reduce((sum, x) => sum + x.revenue, 0),
          expenses: q.slice.reduce((sum, x) => sum + x.expenses, 0),
          ebitda: q.slice.reduce((sum, x) => sum + x.ebitda, 0),
          netIncome: q.slice.reduce((sum, x) => sum + x.netIncome, 0),
          operatingCashFlow: q.slice.reduce((sum, x) => sum + x.operatingCashFlow, 0),
          investingCashFlow: q.slice.reduce((sum, x) => sum + x.investingCashFlow, 0),
          financingCashFlow: q.slice.reduce((sum, x) => sum + x.financingCashFlow, 0),
          closingCash: last?.closingCash ?? 0,
          totalAssets: last?.totalAssets ?? 0,
          equity: last?.equity ?? 0,
          liabilities: last?.liabilities ?? 0,
        };
      });
    }

    // Annual comparative view (FY 2024, FY 2025, FY 2026 Actuals)
    const fy2026Last = monthlySeries[monthlySeries.length - 1];
    const fy2026: AggregatedFinancePoint = {
      periodLabel: 'FY 2026',
      revenue: monthlySeries.reduce((s, x) => s + x.revenue, 0),
      expenses: monthlySeries.reduce((s, x) => s + x.expenses, 0),
      ebitda: monthlySeries.reduce((s, x) => s + x.ebitda, 0),
      netIncome: monthlySeries.reduce((s, x) => s + x.netIncome, 0),
      operatingCashFlow: monthlySeries.reduce((s, x) => s + x.operatingCashFlow, 0),
      investingCashFlow: monthlySeries.reduce((s, x) => s + x.investingCashFlow, 0),
      financingCashFlow: monthlySeries.reduce((s, x) => s + x.financingCashFlow, 0),
      closingCash: fy2026Last?.closingCash ?? 0,
      totalAssets: fy2026Last?.totalAssets ?? 0,
      equity: fy2026Last?.equity ?? 0,
      liabilities: fy2026Last?.liabilities ?? 0,
    };

    const scalePoint = (label: string, revFactor: number, assetFactor: number, eqFactor: number): AggregatedFinancePoint => ({
      periodLabel: label,
      revenue: Math.round(fy2026.revenue * revFactor),
      expenses: Math.round(fy2026.expenses * (revFactor + 0.03)),
      ebitda: Math.round(fy2026.ebitda * (revFactor - 0.02)),
      netIncome: Math.round(fy2026.netIncome * (revFactor - 0.04)),
      operatingCashFlow: Math.round(fy2026.operatingCashFlow * revFactor),
      investingCashFlow: Math.round(fy2026.investingCashFlow * (revFactor + 0.15)),
      financingCashFlow: Math.round(fy2026.financingCashFlow * 1.08),
      closingCash: Math.round(fy2026.closingCash * (revFactor - 0.05)),
      totalAssets: Math.round(fy2026.totalAssets * assetFactor),
      equity: Math.round(fy2026.equity * eqFactor),
      liabilities: Math.round(fy2026.totalAssets * assetFactor) - Math.round(fy2026.equity * eqFactor),
    });

    return [
      scalePoint('FY 2024', 0.78, 0.84, 0.76),
      scalePoint('FY 2025', 0.89, 0.92, 0.88),
      fy2026,
    ];
  }, [granularity, monthlySeries, monthFromIdx, monthToIdx]);

  const summary = useMemo(() => {
    const rev = chartSeries.reduce((s, p) => s + p.revenue, 0);
    const net = chartSeries.reduce((s, p) => s + p.netIncome, 0);
    const ocf = chartSeries.reduce((s, p) => s + p.operatingCashFlow, 0);
    const last = chartSeries[chartSeries.length - 1];
    const marginPct = rev > 0 ? (net / rev) * 100 : 0;
    return {
      revenue: rev,
      netIncome: net,
      operatingCashFlow: ocf,
      closingCash: last?.closingCash ?? 0,
      totalAssets: last?.totalAssets ?? 0,
      equity: last?.equity ?? 0,
      liabilities: last?.liabilities ?? 0,
      marginPct,
    };
  }, [chartSeries]);

  const balanceMix = useMemo(
    () => [
      { name: 'Capitaux Propres (Cl. 1)', value: Math.max(0, summary.equity), color: '#176448' },
      { name: 'Dettes & Passif (Cl. 1/4)', value: Math.max(0, summary.liabilities), color: '#17446B' },
    ],
    [summary]
  );

  const cashFlowMix = useMemo(() => {
    const ocf = Math.max(0, chartSeries.reduce((s, p) => s + p.operatingCashFlow, 0));
    const icf = Math.abs(chartSeries.reduce((s, p) => s + p.investingCashFlow, 0));
    const fcf = Math.abs(chartSeries.reduce((s, p) => s + p.financingCashFlow, 0));
    return [
      { name: 'Flux Opérationnels (+)', value: ocf, color: '#176448' },
      { name: 'Investissements Flotte (-)', value: icf, color: '#C26D1F' },
      { name: 'Remboursements Fin. (-)', value: fcf, color: '#17446B' },
    ];
  }, [chartSeries]);

  const viewLabel =
    granularity === 'monthly'
      ? `Vue Mensuelle (${chartSeries[0]?.periodLabel || ''} – ${chartSeries[chartSeries.length - 1]?.periodLabel || ''})`
      : granularity === 'quarterly'
        ? 'Vue Trimestrielle (T1 – T4 2026)'
        : 'Vue Annuelle Comparative (FY 2024 – FY 2026)';

  const handlePrintDashboardPdf = async (which: 'BILAN' | 'TFT') => {
    const doc =
      which === 'BILAN'
        ? buildBilanPdfDocument(statements, viewLabel)
        : buildCashFlowPdfDocument(statements, viewLabel);
    const rec = await generateBrandedPdf(doc, letterhead, {
      orientation: 'portrait',
      watermark: 'ORIGINAL',
      includeStampAndSignature: true,
      includeQrCode: true,
    });
    onDocumentGenerated?.(rec);
  };

  return (
    <div className="space-y-5">
      {/* Controls Ribbon with Monthly / Quarterly / Annual Dropdown */}
      <div className="erp-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#17446B]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#172B3A]">
                Financial Analytics Dashboard (Recharts — Balance Sheet &amp; Cash Flow)
              </h3>
            </div>
            <p className="text-xs text-[#465A69] mt-0.5">
              {viewLabel} · {BRANCH_FACTORS[branchScope]?.label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePrintDashboardPdf('BILAN')}
              className="erp-btn-secondary min-h-[38px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-[#17446B]" aria-hidden="true" />
              <span>PDF Bilan</span>
            </button>
            <button
              type="button"
              onClick={() => void handlePrintDashboardPdf('TFT')}
              className="erp-btn-secondary min-h-[38px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-[#176448]" aria-hidden="true" />
              <span>PDF Cash Flow</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportCompleteSyscohadaExcelPack(letterhead, statements, accounts, journals, auditChain, viewLabel)
              }
              className="erp-btn-secondary min-h-[38px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#176448]" aria-hidden="true" />
              <span>Excel</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportStatementCsv(
                  `financial-dashboard-${granularity}.csv`,
                  ['Period', 'RevenueXAF', 'ExpensesXAF', 'NetIncomeXAF', 'OperatingCF', 'InvestingCF', 'FinancingCF', 'ClosingCash', 'TotalAssets', 'Equity', 'Liabilities'],
                  chartSeries.map((r) => [
                    r.periodLabel,
                    r.revenue,
                    r.expenses,
                    r.netIncome,
                    r.operatingCashFlow,
                    r.investingCashFlow,
                    r.financingCashFlow,
                    r.closingCash,
                    r.totalAssets,
                    r.equity,
                    r.liabilities,
                  ])
                )
              }
              className="erp-btn-secondary min-h-[38px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenDocument(buildBilanPdfDocument(statements, viewLabel))}
              className="erp-btn-primary min-h-[38px] px-3 text-xs inline-flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Aperçu A4</span>
            </button>
          </div>
        </div>

        {/* Granularity Dropdown (Monthly / Quarterly / Annual) + Branch & Range Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#EDF2F6] text-xs">
          <div>
            <label htmlFor="fin-granularity-select" className="block font-semibold text-[#465A69] mb-1">
              <Calendar className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
              Périodicité d&apos;Analyse (View)
            </label>
            <select
              id="fin-granularity-select"
              value={granularity}
              onChange={(e) => setGranularity(e.target.value as DashboardTimeGranularity)}
              className="erp-input w-full min-h-[38px] text-xs font-semibold"
            >
              <option value="monthly">Monthly — Vue Mensuelle (Jan–Déc 2026)</option>
              <option value="quarterly">Quarterly — Vue Trimestrielle (T1–T4)</option>
              <option value="annual">Annual — Vue Annuelle (2024–2026)</option>
            </select>
          </div>

          <div>
            <label htmlFor="fin-branch-select" className="block font-semibold text-[#465A69] mb-1">
              Périmètre Agence
            </label>
            <select
              id="fin-branch-select"
              value={branchScope}
              onChange={(e) => setBranchScope(e.target.value)}
              className="erp-input w-full min-h-[38px] text-xs"
            >
              {Object.entries(BRANCH_FACTORS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {granularity === 'monthly' ? (
            <>
              <div>
                <label htmlFor="fin-month-from" className="block font-semibold text-[#465A69] mb-1">
                  Mois Début
                </label>
                <select
                  id="fin-month-from"
                  value={monthFromIdx}
                  onChange={(e) => setMonthFromIdx(Number(e.target.value))}
                  className="erp-input w-full min-h-[38px] text-xs"
                >
                  {HISTORICAL_MONTHLY_FINANCE_2026.map((m, idx) => (
                    <option key={m.month} value={idx}>
                      {m.monthLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fin-month-to" className="block font-semibold text-[#465A69] mb-1">
                  Mois Fin
                </label>
                <select
                  id="fin-month-to"
                  value={monthToIdx}
                  onChange={(e) => setMonthToIdx(Number(e.target.value))}
                  className="erp-input w-full min-h-[38px] text-xs"
                >
                  {HISTORICAL_MONTHLY_FINANCE_2026.map((m, idx) => (
                    <option key={m.month} value={idx}>
                      {m.monthLabel}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div className="sm:col-span-2 flex items-end pb-1">
              <StatusLabel
                tone="info"
                label={
                  granularity === 'quarterly'
                    ? 'Agrégation trimestrielle active : 4 trimestres (T1–T4 2026)'
                    : 'Comparatif pluriannuel actif : FY 2024, FY 2025 & FY 2026'
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Actif Bilan (Clôture)"
          value={formatXaf(summary.totalAssets, locale)}
          detail={`Capitaux propres : ${formatXaf(summary.equity, locale)}`}
          tone="info"
        />
        <MetricCard
          label="Trésorerie Nette (Fin Période)"
          value={formatXaf(summary.closingCash, locale)}
          detail={`Flux opérationnel cumulé : ${formatXaf(summary.operatingCashFlow, locale)}`}
          tone="success"
        />
        <MetricCard
          label="Chiffre d'Affaires Cumulé"
          value={formatXaf(summary.revenue, locale)}
          detail={viewLabel}
        />
        <MetricCard
          label="Résultat Net Cumulé"
          value={formatXaf(summary.netIncome, locale)}
          detail={`Marge nette : ${summary.marginPct.toFixed(1)} %`}
          tone={summary.netIncome >= 0 ? 'success' : 'danger'}
        />
      </div>

      {/* PRIMARY ROW: Balance Sheet Trends (AreaChart) & Cash Flow Diagram (ComposedChart) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 1. Balance Sheet Trends */}
        <div className="erp-panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#172B3A]">
                Évolution du Bilan — Balance Sheet Trends (XAF)
              </h4>
              <p className="text-xs text-[#465A69]">
                Actif Total, Capitaux Propres (Classe 1) et Passif / Dettes ({granularity.toUpperCase()})
              </p>
            </div>
            <StatusLabel tone="success" label="Actif = Passif" />
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodLabel" tick={{ fontSize: 11, fill: '#465A69' }} />
                <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11, fill: '#465A69' }} width={58} />
                <Tooltip
                  formatter={(value: unknown) => `${Math.round(Number(value || 0)).toLocaleString('fr-FR')} XAF`}
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #D6DFE7',
                    fontSize: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="totalAssets"
                  name="Total Actif"
                  stroke="#17446B"
                  fill="#17446B"
                  fillOpacity={0.14}
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="equity"
                  name="Capitaux Propres"
                  stroke="#176448"
                  fill="#176448"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="liabilities"
                  name="Dettes & Passif"
                  stroke="#C26D1F"
                  fill="#C26D1F"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Cash Flow Diagram */}
        <div className="erp-panel p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#172B3A]">
                Diagramme des Flux de Trésorerie — Cash Flow (TFT OHADA)
              </h4>
              <p className="text-xs text-[#465A69]">
                Flux Opérationnels, Investissement, Financement &amp; Trésorerie Cumulée
              </p>
            </div>
            <StatusLabel tone="info" label="Classe 5" />
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodLabel" tick={{ fontSize: 11, fill: '#465A69' }} />
                <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11, fill: '#465A69' }} width={58} />
                <ReferenceLine y={0} stroke="#64748B" strokeDasharray="2 2" />
                <Tooltip
                  formatter={(value: unknown) => `${Math.round(Number(value || 0)).toLocaleString('fr-FR')} XAF`}
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #D6DFE7',
                    fontSize: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="operatingCashFlow" name="Flux Opérationnels" fill="#176448" radius={[3, 3, 0, 0]} />
                <Bar dataKey="investingCashFlow" name="Investissements" fill="#C26D1F" radius={[3, 3, 0, 0]} />
                <Bar dataKey="financingCashFlow" name="Financement" fill="#A12222" radius={[3, 3, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="closingCash"
                  name="Trésorerie Clôture"
                  stroke="#17446B"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SECONDARY ROW: Profit & Loss ComposedChart + Structure Donuts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="erp-panel p-5 space-y-3 xl:col-span-2">
          <div>
            <h4 className="text-sm font-bold text-[#172B3A]">
              Synthèse Compte de Résultat (Profit &amp; Loss — CA, Charges &amp; Résultat Net)
            </h4>
            <p className="text-xs text-[#465A69]">
              Comparaison Revenus vs Charges et trajectoire de rentabilité ({granularity.toUpperCase()})
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartSeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodLabel" tick={{ fontSize: 11, fill: '#465A69' }} />
                <YAxis tickFormatter={formatCompact} tick={{ fontSize: 11, fill: '#465A69' }} width={58} />
                <Tooltip
                  formatter={(value: unknown) => `${Math.round(Number(value || 0)).toLocaleString('fr-FR')} XAF`}
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #D6DFE7',
                    fontSize: 12,
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="revenue" name="Chiffre d'Affaires" fill="#17446B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="expenses" name="Charges Totales" fill="#94A3B8" radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="ebitda" name="EBE (EBITDA)" stroke="#245E9B" strokeWidth={2} />
                <Line type="monotone" dataKey="netIncome" name="Résultat Net" stroke="#176448" strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="erp-panel p-5 space-y-4">
          <h4 className="text-sm font-bold text-[#172B3A]">
            Structure Passif &amp; Flux (Cercles)
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <div className="h-[150px]">
              <div className="text-[11px] font-semibold text-center text-[#465A69] mb-1">
                Financement Bilan
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={balanceMix} dataKey="value" nameKey="name" innerRadius={32} outerRadius={54} paddingAngle={2}>
                    {balanceMix.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: unknown) => `${Math.round(Number(value || 0)).toLocaleString('fr-FR')} XAF`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="h-[150px]">
              <div className="text-[11px] font-semibold text-center text-[#465A69] mb-1">
                Flux Trésorerie
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cashFlowMix} dataKey="value" nameKey="name" innerRadius={32} outerRadius={54} paddingAngle={2}>
                    {cashFlowMix.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: unknown) => `${Math.round(Number(value || 0)).toLocaleString('fr-FR')} XAF`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#EDF2F6] text-xs">
            {balanceMix.map((b) => (
              <div key={b.name} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[#465A69]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                  {b.name}
                </span>
                <span className="font-mono font-bold text-[#172B3A]">{formatCompact(b.value)} XAF</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
