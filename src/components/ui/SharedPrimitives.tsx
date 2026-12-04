import React, { useEffect, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  WifiOff,
  LockKeyhole,
  Printer,
  Download,
  Upload,
  Trash2,
  Check,
  X,
  Building2,
} from 'lucide-react';
import { LocaleCode, formatDoualaDateTime, formatXaf, t } from '../../i18n/translations';
import { QrCodeDisplay } from './QrCodeDisplay';

export type SemanticTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const StatusLabel: React.FC<{
  tone: SemanticTone;
  label: string;
}> = ({ tone, label }) => {
  const styles: Record<SemanticTone, string> = {
    success: 'text-[#176448]',
    warning: 'text-[#7A4600]',
    danger: 'text-[#A12222]',
    info: 'text-[#215C91]',
    neutral: 'text-[#465A69]',
  };
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'danger'
      ? XCircle
      : Info;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${styles[tone]}`}>
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const FeedbackBanner: React.FC<{
  tone: Exclude<SemanticTone, 'neutral'>;
  text: string;
  onDismiss?: () => void;
  dismissLabel?: string;
}> = ({ tone, text, onDismiss, dismissLabel = 'Dismiss' }) => {
  const palette: Record<Exclude<SemanticTone, 'neutral'>, string> = {
    success: 'bg-[#E9F5EF] border-[#B7DFCC] text-[#176448]',
    warning: 'bg-[#FFF4DB] border-[#E8CF96] text-[#7A4600]',
    danger: 'bg-[#FCECEC] border-[#E8B8B8] text-[#A12222]',
    info: 'bg-[#EAF2FA] border-[#BCD4EA] text-[#215C91]',
  };
  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'danger'
      ? XCircle
      : Info;

  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={`erp-panel p-4 flex items-center justify-between gap-4 text-sm ${palette[tone]}`}
    >
      <div className="flex items-start sm:items-center gap-2.5 font-semibold min-w-0">
        <Icon className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span className="break-words">{text}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-sm font-semibold underline shrink-0 min-h-[40px] px-2"
        >
          {dismissLabel}
        </button>
      )}
    </div>
  );
};

export const MetricCard: React.FC<{
  label: string;
  value: string;
  detail: string;
  tone?: SemanticTone;
}> = ({ label, value, detail, tone = 'neutral' }) => {
  const detailColor =
    tone === 'warning'
      ? 'text-[#7A4600]'
      : tone === 'danger'
      ? 'text-[#A12222]'
      : tone === 'success'
      ? 'text-[#176448]'
      : 'text-[#465A69]';

  return (
    <div className="erp-panel p-5 flex flex-col justify-between gap-2.5 min-w-0">
      <div className="text-sm font-semibold text-[#465A69]">{label}</div>
      <div className="text-2xl leading-tight font-bold text-[#172B3A] tabular-nums truncate">
        {value}
      </div>
      <div className={`pt-2 border-t border-[#EDF2F6] text-xs font-medium truncate ${detailColor}`}>
        {detail}
      </div>
    </div>
  );
};

export const OfflineGateBanner: React.FC<{
  isOffline: boolean;
  locale: LocaleCode;
  lastSyncIso: string;
}> = ({ isOffline, locale, lastSyncIso }) => {
  if (!isOffline) return null;
  return (
    <div
      role="alert"
      className="bg-[#FCECEC] border-b border-[#E8B8B8] px-4 py-2.5 text-[#A12222] text-sm flex flex-wrap items-center justify-between gap-3 no-print"
    >
      <div className="flex items-center gap-2.5 font-semibold">
        <WifiOff className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t(locale, 'offlineMode')}</span>
        <span aria-hidden="true">·</span>
        <span className="font-normal">
          Last sync: {formatDoualaDateTime(lastSyncIso, locale)}
        </span>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="erp-panel p-8 text-center space-y-3">
    <div className="text-lg font-semibold text-[#172B3A]">{title}</div>
    <p className="text-sm text-[#465A69] max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button type="button" onClick={onAction} className="erp-btn-primary">
        {actionLabel}
      </button>
    )}
  </div>
);

export const ConfirmActionDialog: React.FC<{
  open: boolean;
  title: string;
  objectRef: string;
  branchId: string;
  amountXaf?: number;
  requiresReason: boolean;
  locale: LocaleCode;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}> = ({
  open,
  title,
  objectRef,
  branchId,
  amountXaf,
  requiresReason,
  locale,
  onCancel,
  onConfirm,
}) => {
  const [reason, setReason] = React.useState('');
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setReason('');
      setTimeout(() => reasonRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="fixed inset-0 bg-[#172B3A]/40 z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#D6DFE7] rounded-[12px] max-w-lg w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h2 id="confirm-dialog-title" className="text-xl font-bold text-[#172B3A]">
            {title}
          </h2>
          <LockKeyhole className="w-5 h-5 text-[#17446B] shrink-0" aria-hidden="true" />
        </div>

        <div className="erp-panel-muted p-4 space-y-2 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-[#465A69]">Reference</span>
            <span className="tabular-nums font-semibold text-[#172B3A]">{objectRef}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#465A69]">Branch</span>
            <span className="tabular-nums font-semibold text-[#172B3A]">{branchId}</span>
          </div>
          {typeof amountXaf === 'number' && (
            <div className="flex justify-between gap-2">
              <span className="text-[#465A69]">Amount</span>
              <span className="tabular-nums font-bold text-[#172B3A]">{formatXaf(amountXaf, locale)}</span>
            </div>
          )}
        </div>

        {requiresReason && (
          <div>
            <label htmlFor="action-reason" className="block text-sm font-semibold text-[#172B3A] mb-1.5">
              Reason *
            </label>
            <textarea
              ref={reasonRef}
              id="action-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide operational justification (min 4 characters)..."
              className="erp-input w-full"
            />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="erp-btn-secondary inline-flex items-center gap-2">
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t(locale, 'cancel')}</span>
          </button>
          <button
            type="button"
            disabled={requiresReason && reason.trim().length < 4}
            onClick={() => {
              onConfirm(reason.trim() || 'Confirmed');
              setReason('');
            }}
            className="erp-btn-primary inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{t(locale, 'confirmExecute')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const SeatMapAndList: React.FC<{
  totalSeats: number;
  occupiedSeats: string[];
  heldSeats: string[];
  blockedSeats: string[];
  selectedSeat: string;
  onSelectSeat: (seat: string) => void;
}> = ({ totalSeats, occupiedSeats, heldSeats, blockedSeats, selectedSeat, onSelectSeat }) => {
  const [mode, setMode] = React.useState<'GRID' | 'LIST'>('GRID');
  const rows = Math.ceil(totalSeats / 4);
  const cols = ['A', 'B', 'C', 'D'];
  const allSeats: string[] = [];
  for (let r = 1; r <= rows; r++) {
    for (const c of cols) {
      if (allSeats.length < totalSeats) {
        allSeats.push(`${String(r).padStart(2, '0')}${c}`);
      }
    }
  }

  const getSeatState = (seat: string) => {
    if (occupiedSeats.includes(seat)) return 'SOLD';
    if (heldSeats.includes(seat)) return 'HELD';
    if (blockedSeats.includes(seat)) return 'BLOCKED';
    if (selectedSeat === seat) return 'SELECTED';
    return 'AVAILABLE';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#465A69]">
          <span>Available</span>
          <span className="font-semibold text-[#17446B]">Selected: {selectedSeat}</span>
          <span className="text-[#7A4600]">Held ({heldSeats.length})</span>
          <span>Sold ({occupiedSeats.length})</span>
          <span className="text-[#A12222]">Blocked ({blockedSeats.length})</span>
        </div>
        <div className="flex gap-1 bg-[#EDF2F6] p-1 rounded-[6px] border border-[#D6DFE7]">
          <button
            type="button"
            onClick={() => setMode('GRID')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] min-h-[38px] ${
              mode === 'GRID' ? 'bg-white text-[#172B3A]' : 'text-[#465A69]'
            }`}
          >
            Seat Map
          </button>
          <button
            type="button"
            onClick={() => setMode('LIST')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] min-h-[38px] ${
              mode === 'LIST' ? 'bg-white text-[#172B3A]' : 'text-[#465A69]'
            }`}
          >
            List View
          </button>
        </div>
      </div>

      {mode === 'GRID' ? (
        <div className="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto p-2 bg-[#F6F8FA] border border-[#D6DFE7] rounded-[6px]">
          {allSeats.map((seat) => {
            const st = getSeatState(seat);
            const disabled = st === 'SOLD' || st === 'HELD' || st === 'BLOCKED';
            const cls =
              st === 'SELECTED'
                ? 'bg-[#17446B] text-white border-[#17446B]'
                : st === 'SOLD'
                ? 'bg-[#E8EDF1] text-[#657583] border-[#D6DFE7] cursor-not-allowed'
                : st === 'HELD'
                ? 'bg-[#FFF4DB] text-[#7A4600] border-[#E8CF96] cursor-not-allowed'
                : st === 'BLOCKED'
                ? 'bg-[#FCECEC] text-[#A12222] border-[#E8B8B8] cursor-not-allowed'
                : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EAF2FA]';
            return (
              <button
                key={seat}
                type="button"
                disabled={disabled}
                onClick={() => onSelectSeat(seat)}
                aria-label={`Seat ${seat} status ${st}`}
                className={`min-h-[48px] border rounded-[6px] text-xs font-semibold tabular-nums flex flex-col items-center justify-center ${cls}`}
              >
                <span>{seat}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto border border-[#D6DFE7] rounded-[6px] divide-y divide-[#EDF2F6]">
          {allSeats.map((seat) => {
            const st = getSeatState(seat);
            const disabled = st === 'SOLD' || st === 'HELD' || st === 'BLOCKED';
            return (
              <div key={seat} className="flex items-center justify-between px-3 py-2 text-sm bg-white">
                <span className="tabular-nums font-semibold">Seat {seat}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[#465A69] text-xs">{st}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectSeat(seat)}
                    className="px-3 py-1 min-h-[40px] border border-[#D6DFE7] rounded-[4px] font-semibold text-xs disabled:opacity-50"
                  >
                    Select
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ReceiptPreview: React.FC<{
  pnr: string;
  passengerName: string;
  routeLabel: string;
  seat: string;
  amountXaf: number;
  branchName: string;
  isDuplicate: boolean;
  locale: LocaleCode;
  letterhead?: AgencyLetterheadConfig;
  onVerifyQr?: (docRef: string, docType: string) => void;
  onPrint: () => void;
}> = ({
  pnr,
  passengerName,
  routeLabel,
  seat,
  amountXaf,
  branchName,
  isDuplicate,
  locale,
  letterhead,
  onVerifyQr,
  onPrint,
}) => (
  <div className="erp-panel p-5 space-y-4 print-receipt">
    <div className="flex items-start justify-between gap-3 border-b border-[#D6DFE7] pb-3">
      <div className="flex items-center gap-3">
        {letterhead?.logoUrl ? (
          <img
            src={letterhead.logoUrl}
            alt={letterhead.agencyName}
            className="w-12 h-12 object-contain border border-[#D6DFE7] rounded-[6px] p-1 bg-white shrink-0"
          />
        ) : (
          <DefaultAgencyEmblem className="w-12 h-12 shrink-0" />
        )}
        <div>
          <div className="text-sm font-bold text-[#172B3A]">
            {letterhead?.agencyName || 'CamTransport Interurbain S.A.'}
          </div>
          <div className="text-xs text-[#465A69]">{branchName}</div>
          {letterhead?.phone && (
            <div className="text-[11px] text-[#465A69] tabular-nums">{letterhead.phone}</div>
          )}
        </div>
      </div>
      {isDuplicate && <StatusLabel tone="warning" label={t(locale, 'printDuplicate')} />}
    </div>

    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="space-y-1.5 text-sm flex-1 w-full">
        <div className="flex justify-between">
          <span className="text-[#465A69]">Ticket PNR</span>
          <span className="tabular-nums font-bold">{pnr}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#465A69]">Passenger</span>
          <span className="font-semibold">{passengerName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#465A69]">Route</span>
          <span>{routeLabel}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#465A69]">Seat</span>
          <span className="tabular-nums font-bold">{seat}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-[#EDF2F6]">
          <span className="font-semibold">Total Paid</span>
          <span className="tabular-nums font-bold">{formatXaf(amountXaf, locale)}</span>
        </div>
      </div>

      <QrCodeDisplay
        docRef={pnr}
        docType="PASSENGER_TICKET"
        size={88}
        showVerifyLink={Boolean(onVerifyQr)}
        onOpenVerify={onVerifyQr}
      />
    </div>

    {letterhead?.stampText && (
      <div className="pt-2 border-t border-[#EDF2F6] flex items-center justify-between text-[11px] text-[#465A69]">
        <span>{letterhead.stampText}</span>
        <span>{letterhead.signatureName}</span>
      </div>
    )}

    <button
      type="button"
      onClick={onPrint}
      className="erp-btn-secondary w-full flex items-center justify-center gap-2 no-print"
    >
      <Printer className="w-4 h-4" aria-hidden="true" />
      <span>{isDuplicate ? 'Reprint Duplicate Receipt' : 'Print Receipt'}</span>
    </button>
  </div>
);

export const CsvExportButton: React.FC<{
  label?: string;
  onExport: () => void;
}> = ({ label = 'Export CSV', onExport }) => (
  <button type="button" onClick={onExport} className="erp-btn-secondary inline-flex items-center gap-2">
    <Download className="w-4 h-4" aria-hidden="true" />
    <span>{label}</span>
  </button>
);

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const AnalyticsDonutChart: React.FC<{
  title: string;
  slices: DonutSlice[];
  totalLabel: string;
}> = ({ title, slices, totalLabel }) => {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  let accumulatedAngle = 0;

  return (
    <div className="erp-panel p-5 space-y-4">
      <div className="text-base font-bold text-[#172B3A]">{title}</div>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 100 100">
            {slices.map((slice, idx) => {
              const pct = slice.value / total;
              const strokeDasharray = `${pct * 282.74} 282.74`;
              const strokeDashoffset = -accumulatedAngle * 282.74;
              accumulatedAngle += pct;
              return (
                <circle
                  key={idx}
                  cx="50"
                  cy="50"
                  r="45"
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth="12"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-[#465A69]">Total</span>
            <span className="text-sm font-bold text-[#172B3A] tabular-nums">{totalLabel}</span>
          </div>
        </div>

        <div className="flex-1 space-y-2 w-full">
          {slices.map((slice, idx) => {
            const pct = Math.round((slice.value / total) * 100);
            return (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                  <span className="font-medium text-[#172B3A]">{slice.label}</span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-bold text-[#172B3A]">{slice.value.toLocaleString()}</span>
                  <span className="text-xs text-[#465A69] w-10 text-right">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export interface AgencyLetterheadConfig {
  agencyName: string;
  slogan: string;
  niuTaxId: string;
  rccmNumber: string;
  poBox: string;
  city: string;
  phone: string;
  email: string;
  logoUrl: string;
  stampUrl: string;
  signatureUrl: string;
  stampText: string;
  signatureName: string;
  signatureTitle: string;
}

export const DefaultAgencyEmblem: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-label="CamTransport Official Emblem">
    <rect x="2" y="2" width="60" height="60" rx="10" fill="#17446B" />
    <rect x="10" y="16" width="44" height="24" rx="4" fill="#FFFFFF" />
    <rect x="14" y="20" width="16" height="10" rx="2" fill="#245E9B" />
    <rect x="34" y="20" width="16" height="10" rx="2" fill="#245E9B" />
    <circle cx="20" cy="44" r="5" fill="#FFFFFF" />
    <circle cx="44" cy="44" r="5" fill="#FFFFFF" />
    <circle cx="20" cy="44" r="2.2" fill="#17446B" />
    <circle cx="44" cy="44" r="2.2" fill="#17446B" />
  </svg>
);

export const OfficialLetterheadBanner: React.FC<{
  config: AgencyLetterheadConfig;
  docRef: string;
  docType: string;
  docTitle: string;
  onVerifyQr?: (docRef: string, docType: string) => void;
}> = ({ config, docRef, docType, docTitle, onVerifyQr }) => (
  <div className="border-b-2 border-[#17446B] pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-white">
    <div className="flex items-start gap-4">
      {config.logoUrl ? (
        <img
          src={config.logoUrl}
          alt={`${config.agencyName} logo`}
          className="w-16 h-16 object-contain border border-[#D6DFE7] rounded-[6px] p-1 bg-white shrink-0"
        />
      ) : (
        <DefaultAgencyEmblem className="w-16 h-16 shrink-0" />
      )}
      <div className="space-y-1 text-xs text-[#172B3A]">
        <div className="text-lg font-bold text-[#17446B] tracking-tight">{config.agencyName}</div>
        {config.slogan && <div className="text-xs font-medium text-[#465A69]">{config.slogan}</div>}
        <div className="text-xs text-[#465A69]">
          {config.poBox} · {config.city}
        </div>
        <div className="text-xs text-[#465A69] tabular-nums">
          Tel: {config.phone} · Email: {config.email}
        </div>
        <div className="text-[11px] font-semibold text-[#172B3A] tabular-nums">
          NIU: {config.niuTaxId} · RCCM: {config.rccmNumber}
        </div>
      </div>
    </div>

    <div className="flex items-start gap-4 self-end sm:self-start">
      <div className="text-right space-y-1">
        <div className="text-xs font-bold uppercase tracking-wide text-[#17446B]">{docTitle}</div>
        <div className="text-xs font-mono font-semibold text-[#172B3A] tabular-nums">Ref: {docRef}</div>
      </div>
      <QrCodeDisplay
        docRef={docRef}
        docType={docType}
        size={82}
        showVerifyLink={Boolean(onVerifyQr)}
        onOpenVerify={onVerifyQr}
      />
    </div>
  </div>
);

export const OfficialStampAndSignatureBlock: React.FC<{
  config: AgencyLetterheadConfig;
}> = ({ config }) => (
  <div className="pt-4 mt-4 border-t border-[#D6DFE7] grid grid-cols-1 sm:grid-cols-2 gap-6 printable-section-keep">
    <div className="space-y-2">
      <div className="text-xs font-bold text-[#465A69] uppercase tracking-wide">Official Agency Stamp</div>
      {config.stampUrl ? (
        <img
          src={config.stampUrl}
          alt="Official agency stamp"
          className="h-24 w-36 object-contain border border-[#D6DFE7] rounded-[6px] p-1 bg-white"
        />
      ) : (
        <div className="inline-flex items-center justify-center w-44 h-24 border-2 border-dashed border-[#17446B] rounded-[8px] px-3 text-center">
          <div>
            <div className="text-[11px] font-bold text-[#17446B] uppercase leading-snug">{config.stampText}</div>
            <div className="text-[10px] text-[#465A69] mt-1 tabular-nums">{config.city}</div>
          </div>
        </div>
      )}
    </div>

    <div className="space-y-2 sm:text-right">
      <div className="text-xs font-bold text-[#465A69] uppercase tracking-wide">Authorized Signature</div>
      <div className="sm:flex sm:flex-col sm:items-end">
        {config.signatureUrl ? (
          <img
            src={config.signatureUrl}
            alt="Authorized signature"
            className="h-16 w-44 object-contain border-b border-[#172B3A] pb-1 bg-white"
          />
        ) : (
          <div className="h-14 w-52 border-b border-[#172B3A] flex items-end pb-1 sm:justify-end">
            <span className="font-serif italic text-base text-[#17446B]">{config.signatureName}</span>
          </div>
        )}
        <div className="text-xs font-bold text-[#172B3A] mt-1">{config.signatureName}</div>
        <div className="text-[11px] text-[#465A69]">{config.signatureTitle}</div>
      </div>
    </div>
  </div>
);

function readFileAsDataUrl(file: File, onLoaded: (url: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoaded(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

export const AgencyLetterheadConfigModal: React.FC<{
  open: boolean;
  config: AgencyLetterheadConfig;
  locale: LocaleCode;
  onClose: () => void;
  onSave: (next: AgencyLetterheadConfig) => void;
}> = ({ open, config, locale, onClose, onSave }) => {
  const [form, setForm] = React.useState<AgencyLetterheadConfig>(config);

  React.useEffect(() => {
    setForm(config);
  }, [config, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="letterhead-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#172B3A]/40 z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#D6DFE7] rounded-[12px] max-w-4xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#EDF2F6] pb-3">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-[#17446B]" aria-hidden="true" />
            <h2 id="letterhead-modal-title" className="text-xl font-bold text-[#172B3A]">
              Agency Letterhead, Logo, Stamp & Signature Setup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="erp-btn-secondary min-h-[40px] px-3 inline-flex items-center gap-1.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="erp-panel-muted p-4 space-y-2">
            <div className="font-bold text-[#172B3A]">Agency Logo Image</div>
            <label className="erp-btn-secondary w-full inline-flex items-center justify-center gap-2 cursor-pointer text-xs">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload Logo</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, (logoUrl) => setForm((p) => ({ ...p, logoUrl })));
                }}
              />
            </label>
            {form.logoUrl && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, logoUrl: '' }))}
                className="text-xs text-[#A12222] font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use Default Emblem</span>
              </button>
            )}
          </div>

          <div className="erp-panel-muted p-4 space-y-2">
            <div className="font-bold text-[#172B3A]">Official Stamp / Seal</div>
            <label className="erp-btn-secondary w-full inline-flex items-center justify-center gap-2 cursor-pointer text-xs">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload Stamp</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, (stampUrl) => setForm((p) => ({ ...p, stampUrl })));
                }}
              />
            </label>
            {form.stampUrl && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, stampUrl: '' }))}
                className="text-xs text-[#A12222] font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use Vector Stamp</span>
              </button>
            )}
          </div>

          <div className="erp-panel-muted p-4 space-y-2">
            <div className="font-bold text-[#172B3A]">Authorized Signature</div>
            <label className="erp-btn-secondary w-full inline-flex items-center justify-center gap-2 cursor-pointer text-xs">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload Signature</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) readFileAsDataUrl(file, (signatureUrl) => setForm((p) => ({ ...p, signatureUrl })));
                }}
              />
            </label>
            {form.signatureUrl && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, signatureUrl: '' }))}
                className="text-xs text-[#A12222] font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use Digital Signatory</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          <div>
            <label htmlFor="agency-name" className="block font-semibold mb-1">Agency / Operator Name</label>
            <input
              id="agency-name"
              type="text"
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-slogan" className="block font-semibold mb-1">Tagline / Slogan</label>
            <input
              id="agency-slogan"
              type="text"
              value={form.slogan}
              onChange={(e) => setForm({ ...form, slogan: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-niu" className="block font-semibold mb-1">Tax NIU Number</label>
            <input
              id="agency-niu"
              type="text"
              value={form.niuTaxId}
              onChange={(e) => setForm({ ...form, niuTaxId: e.target.value })}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="agency-rccm" className="block font-semibold mb-1">RCCM Registration</label>
            <input
              id="agency-rccm"
              type="text"
              value={form.rccmNumber}
              onChange={(e) => setForm({ ...form, rccmNumber: e.target.value })}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="agency-pobox" className="block font-semibold mb-1">Postal Address / BP</label>
            <input
              id="agency-pobox"
              type="text"
              value={form.poBox}
              onChange={(e) => setForm({ ...form, poBox: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-city" className="block font-semibold mb-1">City / Country</label>
            <input
              id="agency-city"
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-phone" className="block font-semibold mb-1">Contact Phone</label>
            <input
              id="agency-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="erp-input w-full tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="agency-email" className="block font-semibold mb-1">Official Email</label>
            <input
              id="agency-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-stamp" className="block font-semibold mb-1">Official Stamp Text</label>
            <input
              id="agency-stamp"
              type="text"
              value={form.stampText}
              onChange={(e) => setForm({ ...form, stampText: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div>
            <label htmlFor="agency-sig" className="block font-semibold mb-1">Authorized Signatory</label>
            <input
              id="agency-sig"
              type="text"
              value={form.signatureName}
              onChange={(e) => setForm({ ...form, signatureName: e.target.value })}
              className="erp-input w-full"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="agency-sig-title" className="block font-semibold mb-1">Signatory Title</label>
            <input
              id="agency-sig-title"
              type="text"
              value={form.signatureTitle}
              onChange={(e) => setForm({ ...form, signatureTitle: e.target.value })}
              className="erp-input w-full"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-bold text-[#172B3A]">Live Official Document Preview</div>
          <div className="border-2 border-[#D6DFE7] bg-white p-5 rounded-[8px] space-y-4">
            <OfficialLetterheadBanner
              config={form}
              docRef="DOC-PREVIEW-2026"
              docType="OFFICIAL_LETTERHEAD"
              docTitle="Official Agency Letterhead"
            />
            <div className="py-3 text-xs text-[#465A69]">
              This header, QR authentication code, stamp, and signature appear on all printed tickets, waybills, quotations, proforma invoices, purchase orders, contracts, and payslips.
            </div>
            <OfficialStampAndSignatureBlock config={form} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="erp-btn-secondary inline-flex items-center gap-2">
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t(locale, 'cancel')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(form);
              onClose();
            }}
            className="erp-btn-primary inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Save Letterhead Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const QuickPopupModal: React.FC<{
  open: boolean;
  title: string;
  locale: LocaleCode;
  children: React.ReactNode;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  autoSaveLabel?: string;
}> = ({ open, title, locale, children, onClose, onSubmit, submitLabel = 'Confirm & Submit', autoSaveLabel }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#172B3A]/40 z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#D6DFE7] rounded-[12px] max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF2F6] pb-3">
          <h2 id="quick-popup-title" className="text-xl font-bold text-[#172B3A]">
            {title}
          </h2>
          {autoSaveLabel && (
            <span className="text-xs font-semibold text-[#176448] inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{autoSaveLabel}</span>
            </span>
          )}
        </div>
        <div className="space-y-4">{children}</div>
        <div className="flex justify-end gap-3 pt-3 border-t border-[#EDF2F6]">
          <button type="button" onClick={onClose} className="erp-btn-secondary inline-flex items-center gap-2">
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t(locale, 'cancel')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmit();
              onClose();
            }}
            className="erp-btn-primary inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

