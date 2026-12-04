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
} from 'lucide-react';
import { LocaleCode, formatDoualaDateTime, formatXaf, t } from '../../i18n/translations';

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
          <button type="button" onClick={onCancel} className="erp-btn-secondary">
            {t(locale, 'cancel')}
          </button>
          <button
            type="button"
            disabled={requiresReason && reason.trim().length < 4}
            onClick={() => {
              onConfirm(reason.trim() || 'Confirmed');
              setReason('');
            }}
            className="erp-btn-primary"
          >
            {t(locale, 'confirmExecute')}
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
  onPrint: () => void;
}> = ({ pnr, passengerName, routeLabel, seat, amountXaf, branchName, isDuplicate, locale, onPrint }) => (
  <div className="erp-panel p-5 space-y-3 print-receipt">
    <div className="flex items-center justify-between border-b border-[#D6DFE7] pb-2">
      <div>
        <div className="text-sm font-bold text-[#172B3A]">CamTransport Interurbain</div>
        <div className="text-xs text-[#465A69]">{branchName}</div>
      </div>
      {isDuplicate && <StatusLabel tone="warning" label={t(locale, 'printDuplicate')} />}
    </div>
    <div className="space-y-1.5 text-sm">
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
    <button type="button" onClick={onPrint} className="erp-btn-secondary w-full flex items-center justify-center gap-2 no-print">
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
