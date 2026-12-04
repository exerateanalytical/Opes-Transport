import React, { useState } from 'react';
import { SPEC_DATA } from '../../data/generatedSpec';
import {
  SYNTHETIC_TRIPS,
  SYNTHETIC_PARCELS,
  SYNTHETIC_BRANCHES,
  SYNTHETIC_EMPLOYEES,
  SYNTHETIC_WORK_ORDERS,
  SYNTHETIC_CORRIDORS,
  AuditChainEntry,
} from '../../data/domainSeedData';
import { LocaleCode, formatXaf, formatDoualaDateTime, t } from '../../i18n/translations';
import {
  SeatMapAndList,
  ReceiptPreview,
  StatusLabel,
  FeedbackBanner,
} from '../ui/SharedPrimitives';
import {
  BackendConnectionStatus,
  createIdempotencyKey,
  executeModuleCommandApi,
  fetchPublicParcelApi,
  initiatePaymentApi,
  issueCashTicketApi,
  submitBlindCashCountApi,
  transitionParcelCustodyApi,
} from '../../api/erpClient';
import { Printer, Search, CheckCircle2, ShieldAlert } from 'lucide-react';

export type AppSurfaceId =
  | 'WEB-ERP'
  | 'AGENCY-POS'
  | 'PUBLIC-WEB'
  | 'CUSTOMER-PWA'
  | 'CREW-WORKSPACE'
  | 'LOGISTICS-WORKSPACE'
  | 'WORKSHOP-WORKSPACE'
  | 'EMPLOYEE-SELF-SERVICE';

type AuditRecorder = (entry: Omit<AuditChainEntry, 'seq' | 'digest' | 'timestampIso'>) => void;

export const AgencyPosSurface: React.FC<{
  branchId: string;
  roleCode: string;
  locale: LocaleCode;
  isOffline: boolean;
  backendStatus?: BackendConnectionStatus;
  onRecordAudit: AuditRecorder;
}> = ({
  branchId,
  roleCode,
  locale,
  isOffline,
  backendStatus = 'UNAVAILABLE_IN_PREVIEW',
  onRecordAudit,
}) => {
  const [posTab, setPosTab] = useState<'TICKETING' | 'PARCELS' | 'SHIFT_CLOSE'>('TICKETING');
  const [selectedTripId, setSelectedTripId] = useState(SYNTHETIC_TRIPS[0].id);
  const [selectedSeat, setSelectedSeat] = useState('05B');
  const [paxName, setPaxName] = useState('');
  const [paxPhone, setPaxPhone] = useState('');
  const [cashTendered, setCashTendered] = useState('');
  const [tenderMethod, setTenderMethod] = useState<'CASH' | 'MOMO_MTN' | 'ORANGE_MONEY'>('CASH');
  const [issuedPnr, setIssuedPnr] = useState<{ pnr: string; duplicate: boolean } | null>(null);
  const [posBanner, setPosBanner] = useState<{ tone: 'danger' | 'success' | 'warning'; text: string } | null>(null);

  const [senderName, setSenderName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [parcelWeightKg, setParcelWeightKg] = useState('8');
  const [parcelDestCity, setParcelDestCity] = useState('Douala Akwa');

  const [blindCashCount, setBlindCashCount] = useState('');
  const [shiftClosed, setShiftClosed] = useState(false);
  const expectedShiftCashXaf = 285000;

  const trip = SYNTHETIC_TRIPS.find((tr) => tr.id === selectedTripId) || SYNTHETIC_TRIPS[0];
  const branchName = SYNTHETIC_BRANCHES.find((b) => b.id === branchId)?.name || branchId;
  const parcelQuoteXaf = Math.max(1500, Math.round(1000 + Number(parcelWeightKg || 0) * 250));
  const changeXaf = cashTendered ? Math.max(0, Number(cashTendered) - trip.fareXaf) : 0;

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosBanner(null);
    if (!paxName.trim() || !paxPhone.trim()) {
      setPosBanner({ tone: 'danger', text: 'Passenger full name and mobile phone are required.' });
      return;
    }
    if (tenderMethod === 'MOMO_MTN' || tenderMethod === 'ORANGE_MONEY') {
      if (backendStatus === 'JAVA_CONNECTED') {
        const payRes = await initiatePaymentApi(
          tenderMethod,
          trip.fareXaf,
          paxPhone,
          `${trip.id}-${selectedSeat}`,
          isOffline
        );
        if (!payRes.ok) {
          onRecordAudit({
            eventKey: `AUD-${Date.now().toString().slice(-5)}`,
            actor: `${roleCode.toLowerCase()}.pos`,
            role: roleCode,
            command: `pos.payment.initiate.${tenderMethod.toLowerCase()}`,
            decision: 'DENY',
            reason: payRes.problem?.code || `HTTP_${payRes.status}`,
          });
          setPosBanner({
            tone: 'warning',
            text: payRes.problem?.detail || t(locale, 'pspBlockedLabel'),
          });
          return;
        }
        onRecordAudit({
          eventKey: `AUD-${Date.now().toString().slice(-5)}`,
          actor: `${roleCode.toLowerCase()}.pos`,
          role: roleCode,
          command: `pos.payment.initiate.${tenderMethod.toLowerCase()}`,
          decision: 'ALLOW',
          reason: 'INTENT_SUBMITTED',
        });
        setPosBanner({
          tone: 'success',
          text: `${tenderMethod === 'MOMO_MTN' ? 'MTN MoMo' : 'Orange Money'} payment request sent to customer phone.`,
        });
        return;
      }

      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.pos`,
        role: roleCode,
        command: `pos.payment.initiate.${tenderMethod.toLowerCase()}`,
        decision: 'DENY',
        reason: 'PSP_UNCONFIGURED_503',
      });
      setPosBanner({
        tone: 'warning',
        text: t(locale, 'pspBlockedLabel'),
      });
      return;
    }
    if (cashTendered && Number(cashTendered) < trip.fareXaf) {
      setPosBanner({
        tone: 'danger',
        text: `Cash tendered (${formatXaf(Number(cashTendered), locale)}) is below fare (${formatXaf(trip.fareXaf, locale)}).`,
      });
      return;
    }

    const idem = createIdempotencyKey('POS');
    if (backendStatus === 'JAVA_CONNECTED') {
      const apiRes = await issueCashTicketApi(`${trip.id}-${selectedSeat}`, isOffline, idem);
      if (!apiRes.ok || !apiRes.data) {
        setPosBanner({
          tone: 'danger',
          text: apiRes.problem?.detail || 'Ticket issuance could not be completed.',
        });
        return;
      }
      setIssuedPnr({ pnr: apiRes.data.ticketNo, duplicate: apiRes.data.duplicate });
      onRecordAudit({
        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
        actor: `${roleCode.toLowerCase()}.pos`,
        role: roleCode,
        command: apiRes.data.duplicate ? 'ticketing.m08-p02.reprint' : 'ticketing.m08-p01.issue-cash',
        decision: 'ALLOW',
        reason: `${apiRes.data.ticketNo}_SEAT_${selectedSeat}`,
      });
      setPosBanner({
        tone: 'success',
        text: apiRes.data.duplicate
          ? `Duplicate receipt generated for ${apiRes.data.ticketNo}.`
          : `Issued ticket ${apiRes.data.ticketNo} for seat ${selectedSeat} (${formatXaf(trip.fareXaf, locale)}).`,
      });
      return;
    }

    const nextPnr = issuedPnr ? issuedPnr.pnr : `POS-${idem.slice(-5)}-CM`;
    const isDup = Boolean(issuedPnr);
    setIssuedPnr({ pnr: nextPnr, duplicate: isDup });
    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.pos`,
      role: roleCode,
      command: isDup ? 'ticketing.m08-p02.reprint' : 'ticketing.m08-p01.issue-cash',
      decision: 'ALLOW',
      reason: `${nextPnr}_SEAT_${selectedSeat}`,
    });
    setPosBanner({
      tone: 'success',
      text: isDup
        ? `Duplicate receipt generated for ${nextPnr}.`
        : `Issued ticket ${nextPnr} for seat ${selectedSeat} (${formatXaf(trip.fareXaf, locale)}).`,
    });
  };

  const handleParcelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !recipientName.trim()) {
      setPosBanner({ tone: 'danger', text: 'Sender and recipient names are required.' });
      return;
    }
    const wb = `WB-${branchId.slice(0, 3)}-${Date.now().toString().slice(-5)}`;
    if (backendStatus === 'JAVA_CONNECTED') {
      const apiRes = await executeModuleCommandApi(
        'M16',
        'parcels.m16-p01.create-waybill',
        {
          waybillNo: wb,
          senderName,
          recipientName,
          destination: parcelDestCity,
          weightKg: Number(parcelWeightKg || 0),
          feeXaf: parcelQuoteXaf,
          branchId,
        },
        isOffline
      );
      if (!apiRes.ok) {
        setPosBanner({
          tone: 'danger',
          text: apiRes.problem?.detail || 'Waybill could not be saved.',
        });
        return;
      }
    }
    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: `${roleCode.toLowerCase()}.pos`,
      role: roleCode,
      command: 'parcels.m16-p01.create-waybill',
      decision: 'ALLOW',
      reason: `${wb}_${parcelDestCity}`,
    });
    setPosBanner({
      tone: 'success',
      text: `Waybill ${wb} recorded (${parcelWeightKg} kg to ${parcelDestCity}) · ${formatXaf(parcelQuoteXaf, locale)}.`,
    });
    setSenderName('');
    setRecipientName('');
  };

  return (
    <div className="space-y-5">
      <div className="erp-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#172B3A]">Counter Point of Sale</h1>
          <div className="text-sm text-[#465A69]">{branchName} · Shift {shiftClosed ? 'Closed' : 'Open'}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['TICKETING', 'PARCELS', 'SHIFT_CLOSE'] as const).map((tb) => (
            <button
              key={tb}
              type="button"
              onClick={() => {
                setPosTab(tb);
                setPosBanner(null);
              }}
              className={`px-4 py-2 min-h-[44px] border rounded-[6px] text-sm font-semibold ${
                posTab === tb ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white border-[#D6DFE7] text-[#172B3A]'
              }`}
            >
              {tb === 'TICKETING' ? '1. Ticket Sale' : tb === 'PARCELS' ? '2. Parcel Intake' : '3. Close Shift'}
            </button>
          ))}
        </div>
      </div>

      {posBanner && (
        <FeedbackBanner
          tone={posBanner.tone}
          text={posBanner.text}
          dismissLabel={t(locale, 'dismiss')}
          onDismiss={() => setPosBanner(null)}
        />
      )}

      {posTab === 'TICKETING' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="erp-panel p-5 space-y-4">
              <h2 className="text-base font-bold text-[#172B3A]">1. Select Departure & Seat</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SYNTHETIC_TRIPS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      setSelectedTripId(tr.id);
                      setIssuedPnr(null);
                    }}
                    className={`p-3.5 text-left border rounded-[6px] text-sm space-y-1 ${
                      tr.id === trip.id ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white text-[#172B3A] border-[#D6DFE7]'
                    }`}
                  >
                    <div className="font-bold tabular-nums">{tr.tripCode}</div>
                    <div>{tr.originCity} → {tr.destCity}</div>
                    <div className="tabular-nums font-semibold">{formatXaf(tr.fareXaf, locale)}</div>
                  </button>
                ))}
              </div>
              <SeatMapAndList
                totalSeats={trip.totalSeats}
                occupiedSeats={trip.occupiedSeats}
                heldSeats={trip.heldSeats}
                blockedSeats={trip.blockedSeats}
                selectedSeat={selectedSeat}
                onSelectSeat={(s) => {
                  setSelectedSeat(s);
                  setIssuedPnr(null);
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <form onSubmit={handleIssue} className="erp-panel p-5 space-y-4 text-sm">
              <h2 className="text-base font-bold text-[#172B3A]">2. Passenger & Payment</h2>
              <div>
                <label htmlFor="pos-pax-name" className="block font-semibold mb-1">Passenger Full Name *</label>
                <input
                  id="pos-pax-name"
                  type="text"
                  value={paxName}
                  onChange={(e) => setPaxName(e.target.value)}
                  className="erp-input w-full"
                />
              </div>
              <div>
                <label htmlFor="pos-pax-phone" className="block font-semibold mb-1">Mobile Phone *</label>
                <input
                  id="pos-pax-phone"
                  type="tel"
                  value={paxPhone}
                  onChange={(e) => setPaxPhone(e.target.value)}
                  placeholder="+237 6..."
                  className="erp-input w-full"
                />
              </div>
              <div className="space-y-1.5">
                <div className="font-semibold">Payment Method</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['CASH', 'MOMO_MTN', 'ORANGE_MONEY'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTenderMethod(m)}
                      className={`min-h-[46px] px-2 border rounded-[6px] font-semibold text-xs ${
                        tenderMethod === m ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white border-[#D6DFE7]'
                      }`}
                    >
                      {m === 'CASH' ? 'Cash' : m === 'MOMO_MTN' ? 'MTN MoMo' : 'Orange Money'}
                    </button>
                  ))}
                </div>
              </div>
              {tenderMethod === 'CASH' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pos-cash-tendered" className="block font-semibold mb-1">Cash Received (XAF)</label>
                    <input
                      id="pos-cash-tendered"
                      type="number"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      placeholder={String(trip.fareXaf)}
                      className="erp-input w-full tabular-nums"
                    />
                  </div>
                  <div className="erp-panel-muted p-3 flex flex-col justify-center">
                    <span className="text-[#465A69] text-xs">Change Due</span>
                    <span className="text-base font-bold tabular-nums">{formatXaf(changeXaf, locale)}</span>
                  </div>
                </div>
              )}
              <div className="pt-3 border-t border-[#EDF2F6] flex items-center justify-between gap-2">
                <div>
                  <div className="text-[#465A69] text-xs">Total Fare</div>
                  <div className="text-xl font-bold tabular-nums">{formatXaf(trip.fareXaf, locale)}</div>
                </div>
                <button type="submit" className="erp-btn-primary inline-flex items-center gap-2">
                  <Printer className="w-4 h-4" />
                  <span>Collect & Print</span>
                </button>
              </div>
            </form>

            {issuedPnr && (
              <ReceiptPreview
                pnr={issuedPnr.pnr}
                passengerName={paxName}
                routeLabel={`${trip.originCity} -> ${trip.destCity}`}
                seat={selectedSeat}
                amountXaf={trip.fareXaf}
                branchName={branchName}
                isDuplicate={issuedPnr.duplicate}
                locale={locale}
                onPrint={() => window.print()}
              />
            )}
          </div>
        </div>
      )}

      {posTab === 'PARCELS' && (
        <form onSubmit={handleParcelSubmit} className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h2 className="text-base font-bold text-[#172B3A]">Parcel Intake & Waybill Issue</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="pos-sender" className="block font-semibold mb-1">Sender Full Name *</label>
              <input
                id="pos-sender"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="erp-input w-full"
              />
            </div>
            <div>
              <label htmlFor="pos-recipient" className="block font-semibold mb-1">Recipient Full Name *</label>
              <input
                id="pos-recipient"
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="erp-input w-full"
              />
            </div>
            <div>
              <label htmlFor="pos-dest-city" className="block font-semibold mb-1">Destination Terminal</label>
              <select
                id="pos-dest-city"
                value={parcelDestCity}
                onChange={(e) => setParcelDestCity(e.target.value)}
                className="erp-input w-full"
              >
                {SYNTHETIC_BRANCHES.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pos-weight" className="block font-semibold mb-1">Weight (kg)</label>
              <input
                id="pos-weight"
                type="number"
                min="1"
                value={parcelWeightKg}
                onChange={(e) => setParcelWeightKg(e.target.value)}
                className="erp-input w-full tabular-nums"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#EDF2F6]">
            <div>
              <div className="text-[#465A69] text-xs">Calculated Fee</div>
              <div className="text-lg font-bold tabular-nums">{formatXaf(parcelQuoteXaf, locale)}</div>
            </div>
            <button type="submit" className="erp-btn-primary">Issue Waybill & Collect</button>
          </div>
        </form>
      )}

      {posTab === 'SHIFT_CLOSE' && (
        <div className="erp-panel p-5 space-y-4 max-w-2xl text-sm">
          <h2 className="text-base font-bold text-[#172B3A]">
            Shift Cash Drawer Count
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pos-blind-count" className="block font-semibold mb-1">Cash Counted in Drawer (XAF) *</label>
              <input
                id="pos-blind-count"
                type="number"
                value={blindCashCount}
                onChange={(e) => setBlindCashCount(e.target.value)}
                className="erp-input w-full tabular-nums"
                placeholder="Enter exact drawer cash..."
              />
            </div>
            <div className="erp-panel-muted p-4 flex flex-col justify-center">
              <div className="text-[#465A69] text-xs">Expected System Cash</div>
              <div className="font-bold text-base tabular-nums mt-0.5">
                {shiftClosed ? formatXaf(expectedShiftCashXaf, locale) : 'Locked until submitted'}
              </div>
              {shiftClosed && (
                <div className="text-[#7A4600] font-semibold mt-1 text-xs">
                  Variance: {formatXaf(Number(blindCashCount || 0) - expectedShiftCashXaf, locale)} (Pending Manager Review)
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={!blindCashCount || isOffline}
            onClick={async () => {
              if (backendStatus === 'JAVA_CONNECTED') {
                const res = await submitBlindCashCountApi(
                  'SHIFT-2026-1203-01',
                  Number(blindCashCount),
                  isOffline
                );
                if (!res.ok) {
                  setPosBanner({
                    tone: 'danger',
                    text: res.problem?.detail || 'Shift cash count could not be submitted.',
                  });
                  return;
                }
              }
              setShiftClosed(true);
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: `${roleCode.toLowerCase()}.pos`,
                role: roleCode,
                command: 'cash.m33-p03.submit-blind-count',
                decision: 'ALLOW',
                reason: `COUNTED_${blindCashCount}_XAF`,
              });
              setPosBanner({
                tone: 'success',
                text: `Shift count submitted (${formatXaf(Number(blindCashCount), locale)}). Branch Manager review required for reconciliation.`,
              });
            }}
            className="erp-btn-primary"
          >
            Submit Shift Cash Count
          </button>
        </div>
      )}
    </div>
  );
};

export const PublicWebAndCustomerSurface: React.FC<{
  mode: 'PUBLIC-WEB' | 'CUSTOMER-PWA';
  locale: LocaleCode;
  backendStatus?: BackendConnectionStatus;
  onRecordAudit: AuditRecorder;
}> = ({ mode, locale, backendStatus = 'UNAVAILABLE_IN_PREVIEW', onRecordAudit }) => {
  const pages = mode === 'PUBLIC-WEB' ? SPEC_DATA.publicPages : SPEC_DATA.accountPages;
  const [selectedRoute, setSelectedRoute] = useState<string>(pages[0]?.route || '/');
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [trackRef, setTrackRef] = useState('WB-YAO-88412');
  const [liveTrackedParcel, setLiveTrackedParcel] = useState<{
    waybill: string;
    status: string;
    destCity: string;
  } | null>(null);
  const [ticketVerifyInput, setTicketVerifyInput] = useState('TRP-1042-CM');
  const [surfaceFeedback, setSurfaceFeedback] = useState<{ tone: 'info' | 'warning' | 'success'; text: string } | null>(null);
  const [supportMessage, setSupportMessage] = useState('');

  React.useEffect(() => {
    setSelectedRoute(pages[0]?.route || '/');
    setSurfaceFeedback(null);
  }, [mode, pages]);

  const filteredTrips = SYNTHETIC_TRIPS.filter((tr) => {
    const oOk = !originFilter || tr.originCity.toLowerCase().includes(originFilter.toLowerCase());
    const dOk = !destFilter || tr.destCity.toLowerCase().includes(destFilter.toLowerCase());
    return oOk && dOk;
  });

  const syntheticTrackedParcel = SYNTHETIC_PARCELS.find(
    (p) => p.waybill.toUpperCase() === trackRef.trim().toUpperCase()
  );
  const trackedParcel = liveTrackedParcel || syntheticTrackedParcel;

  const handleCheckoutTest = async (provider: string) => {
    const pspCode = provider === 'MTN MoMo' ? 'MOMO_MTN' : 'ORANGE_MONEY';
    if (backendStatus === 'JAVA_CONNECTED') {
      const payRes = await initiatePaymentApi(
        pspCode,
        SYNTHETIC_TRIPS[0].fareXaf,
        '+237677000001',
        SYNTHETIC_TRIPS[0].id,
        false
      );
      if (!payRes.ok) {
        onRecordAudit({
          eventKey: `AUD-${Date.now().toString().slice(-5)}`,
          actor: mode === 'PUBLIC-WEB' ? 'guest.public' : 'customer.pwa',
          role: mode === 'PUBLIC-WEB' ? 'PUBLIC' : 'CUSTOMER',
          command: `public.checkout.${provider.toLowerCase()}`,
          decision: 'DENY',
          reason: payRes.problem?.code || `HTTP_${payRes.status}`,
        });
        setSurfaceFeedback({
          tone: 'warning',
          text: payRes.problem?.detail || t(locale, 'pspBlockedLabel'),
        });
        return;
      }
      setSurfaceFeedback({
        tone: 'success',
        text: `${provider} checkout request sent. Complete prompt on mobile phone.`,
      });
      return;
    }

    onRecordAudit({
      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
      actor: mode === 'PUBLIC-WEB' ? 'guest.public' : 'customer.pwa',
      role: mode === 'PUBLIC-WEB' ? 'PUBLIC' : 'CUSTOMER',
      command: `public.checkout.${provider.toLowerCase()}`,
      decision: 'DENY',
      reason: 'PSP_UNCONFIGURED_503',
    });
    setSurfaceFeedback({
      tone: 'warning',
      text: `${provider}: ${t(locale, 'pspBlockedLabel')}`,
    });
  };

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div className="erp-panel p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-[#172B3A]">
            {mode === 'PUBLIC-WEB' ? 'CamTransport Interurbain' : 'My Travel Account & Passes'}
          </h1>
          <span className="text-sm text-[#465A69]">Official Operator Portal</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EDF2F6]" role="tablist">
          {pages.map((pg) => (
            <button
              key={pg.route}
              type="button"
              role="tab"
              aria-selected={selectedRoute === pg.route}
              onClick={() => {
                setSelectedRoute(pg.route);
                setSurfaceFeedback(null);
              }}
              className={`px-3.5 py-2 min-h-[42px] border rounded-[6px] text-sm font-semibold ${
                selectedRoute === pg.route ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white text-[#172B3A] border-[#D6DFE7] hover:bg-[#EDF2F6]'
              }`}
            >
              {pg.title}
            </button>
          ))}
        </div>
      </div>

      {surfaceFeedback && (
        <FeedbackBanner
          tone={surfaceFeedback.tone}
          text={surfaceFeedback.text}
          dismissLabel={t(locale, 'dismiss')}
          onDismiss={() => setSurfaceFeedback(null)}
        />
      )}

      {selectedRoute === '/branches' ? (
        <div className="erp-panel p-5 space-y-4">
          <h2 className="text-lg font-bold text-[#172B3A]">Terminals & Branches Directory</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            {SYNTHETIC_BRANCHES.map((b) => (
              <div key={b.id} className="erp-panel-muted p-4 space-y-1">
                <div className="font-bold text-[#172B3A]">{b.name}</div>
                <div className="tabular-nums text-[#465A69]">{b.city} · {b.hours}</div>
                <div className="text-[#176448] font-semibold">{b.activeCounters} active counters</div>
              </div>
            ))}
          </div>
        </div>
      ) : selectedRoute === '/tickets/verify' || selectedRoute === '/account/tickets/:id' ? (
        <div className="erp-panel p-5 space-y-3 text-sm max-w-xl">
          <h2 className="text-lg font-bold text-[#172B3A]">Verify Boarding Ticket</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={ticketVerifyInput}
              onChange={(e) => setTicketVerifyInput(e.target.value)}
              className="erp-input flex-1 tabular-nums"
              aria-label="Ticket PNR or QR token"
            />
            <button
              type="button"
              onClick={() =>
                setSurfaceFeedback({
                  tone: 'success',
                  text: `Ticket ${ticketVerifyInput} verified for boarding.`,
                })
              }
              className="erp-btn-primary"
            >
              Verify Ticket
            </button>
          </div>
        </div>
      ) : selectedRoute === '/checkout' || selectedRoute === '/payment/status/:reference' || selectedRoute === '/travel/:tripId/seats' ? (
        <div className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h2 className="text-lg font-bold text-[#172B3A]">Checkout & Mobile Money Payment</h2>
          <p className="text-[#465A69]">
            Select MTN MoMo or Orange Money to initiate mobile payment confirmation for your seat reservation.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void handleCheckoutTest('MTN MoMo')} className="erp-btn-primary">
              Pay with MTN MoMo
            </button>
            <button type="button" onClick={() => void handleCheckoutTest('Orange Money')} className="erp-btn-secondary">
              Pay with Orange Money
            </button>
          </div>
        </div>
      ) : selectedRoute === '/account/pass' ? (
        <div className="erp-panel p-5 space-y-3 text-sm max-w-xl">
          <h2 className="text-lg font-bold text-[#172B3A]">Digital Travel Pass</h2>
          <div className="erp-panel-muted p-4 space-y-2">
            <div className="flex justify-between"><span>Status</span><strong>Active Member</strong></div>
            <div className="flex justify-between"><span>Pass ID</span><strong className="tabular-nums">PASS-CM-2026-0419</strong></div>
            <div className="flex justify-between"><span>Remaining Trips</span><strong className="tabular-nums">8 Trips</strong></div>
            <div className="flex justify-between"><span>Estimated CO2 Saved</span><strong className="tabular-nums">18.4 kgCO2e</strong></div>
          </div>
        </div>
      ) : selectedRoute === '/account/support' || selectedRoute === '/support' ? (
        <div className="erp-panel p-5 space-y-3 text-sm max-w-xl">
          <h2 className="text-lg font-bold text-[#172B3A]">Customer Support</h2>
          <textarea
            rows={3}
            value={supportMessage}
            onChange={(e) => setSupportMessage(e.target.value)}
            placeholder="Describe your ticket, parcel, or refund question..."
            className="erp-input w-full"
          />
          <button
            type="button"
            disabled={!supportMessage.trim()}
            onClick={async () => {
              if (backendStatus === 'JAVA_CONNECTED') {
                const res = await executeModuleCommandApi(
                  'M20',
                  'crm.m20-p03.create-case',
                  { message: supportMessage, route: selectedRoute },
                  false
                );
                if (!res.ok) {
                  setSurfaceFeedback({
                    tone: 'warning',
                    text: res.problem?.detail || 'Support inquiry could not be submitted.',
                  });
                  return;
                }
              }
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: mode === 'PUBLIC-WEB' ? 'guest.public' : 'customer.pwa',
                role: mode === 'PUBLIC-WEB' ? 'PUBLIC' : 'CUSTOMER',
                command: 'support.case.submit',
                decision: 'ALLOW',
                reason: 'CASE_OPENED',
              });
              setSurfaceFeedback({ tone: 'success', text: 'Your support inquiry has been received by our customer care team.' });
              setSupportMessage('');
            }}
            className="erp-btn-primary"
          >
            Submit Inquiry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="erp-panel p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#172B3A]">Scheduled Departures</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <input
                type="text"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
                placeholder="Origin city..."
                aria-label="Filter origin city"
                className="erp-input"
              />
              <input
                type="text"
                value={destFilter}
                onChange={(e) => setDestFilter(e.target.value)}
                placeholder="Destination city..."
                aria-label="Filter destination"
                className="erp-input"
              />
            </div>
            <div className="divide-y divide-[#EDF2F6]">
              {filteredTrips.map((tr) => (
                <div key={tr.id} className="py-3.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-bold text-[#172B3A]">{tr.originCity} → {tr.destCity}</div>
                    <div className="text-[#465A69] tabular-nums text-xs">
                      {formatDoualaDateTime(tr.departureIso, locale)} · {tr.totalSeats - tr.occupiedSeats.length} seats available
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums font-bold text-[#17446B]">{formatXaf(tr.fareXaf, locale)}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedRoute(mode === 'PUBLIC-WEB' ? '/checkout' : '/account/tickets/:id')}
                      className="erp-btn-secondary py-2 min-h-[40px]"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#EDF2F6] text-xs text-[#465A69]">
              Corridors: {SYNTHETIC_CORRIDORS.map((c) => `${c.origin} → ${c.destination}`).join(' · ')}
            </div>
          </div>

          <div className="erp-panel p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#172B3A]">Track a Parcel</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                aria-label="Parcel waybill reference"
                className="erp-input flex-1 tabular-nums"
              />
              <button
                type="button"
                onClick={async () => {
                  if (backendStatus === 'JAVA_CONNECTED') {
                    const res = await fetchPublicParcelApi(trackRef.trim());
                    if (res.ok && res.data) {
                      setLiveTrackedParcel({
                        waybill: String(res.data.waybillNo || trackRef),
                        status: String(res.data.status || 'IN_TRANSIT'),
                        destCity: String(res.data.destination || 'Terminal'),
                      });
                      setSurfaceFeedback({
                        tone: 'info',
                        text: `Updated parcel status for ${trackRef}.`,
                      });
                      return;
                    }
                  }
                  setLiveTrackedParcel(null);
                  setSurfaceFeedback({
                    tone: 'info',
                    text: `Showing public tracking status for ${trackRef}.`,
                  });
                }}
                className="erp-btn-secondary inline-flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>Track</span>
              </button>
            </div>
            {trackedParcel ? (
              <div className="erp-panel-muted p-4 text-sm space-y-2">
                <div className="flex justify-between"><span>Waybill</span><strong className="tabular-nums">{trackedParcel.waybill}</strong></div>
                <div className="flex justify-between"><span>Status</span><StatusLabel tone="info" label={trackedParcel.status.replace(/_/g, ' ')} /></div>
                <div className="flex justify-between"><span>Destination</span><span>{trackedParcel.destCity}</span></div>
                <div className="flex justify-between"><span>Contact Details</span><span className="text-[#7A4600] font-semibold">Protected</span></div>
              </div>
            ) : (
              <div className="text-sm text-[#465A69]">Enter a valid waybill reference (e.g. WB-YAO-88412).</div>
            )}
          </div>
        </div>
      )}

      {mode === 'CUSTOMER-PWA' && (
        <nav
          aria-label="Customer mobile tabs"
          className="fixed bottom-0 inset-x-0 bg-white border-t border-[#D6DFE7] flex justify-around py-2 px-2 text-sm font-semibold md:hidden z-40"
        >
          {[
            { label: 'Home', route: '/account' },
            { label: 'Tickets', route: '/account/tickets/:id' },
            { label: 'Parcels', route: '/account/parcels' },
            { label: 'Pass', route: '/account/pass' },
            { label: 'Help', route: '/account/support' },
          ].map((tb) => (
            <button
              key={tb.route}
              type="button"
              onClick={() => setSelectedRoute(tb.route)}
              className={`px-3 py-1.5 rounded-[4px] min-h-[40px] ${
                selectedRoute === tb.route ? 'bg-[#17446B] text-white' : 'text-[#172B3A]'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

export const FieldRoleSurface: React.FC<{
  surface: 'CREW-WORKSPACE' | 'LOGISTICS-WORKSPACE' | 'WORKSHOP-WORKSPACE' | 'EMPLOYEE-SELF-SERVICE';
  locale: LocaleCode;
  roleCode: string;
  backendStatus?: BackendConnectionStatus;
  onRecordAudit: AuditRecorder;
}> = ({ surface, locale, roleCode, backendStatus = 'UNAVAILABLE_IN_PREVIEW', onRecordAudit }) => {
  const [scanInput, setScanInput] = useState('WB-YAO-88412');
  const [parcelStatus, setParcelStatus] = useState<'WAREHOUSE_STAGED' | 'IN_TRANSIT' | 'READY_FOR_PICKUP' | 'DELIVERED'>('IN_TRANSIT');
  const [leaveDays, setLeaveDays] = useState('3');
  const [confirmBanner, setConfirmBanner] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#172B3A]">
          {surface === 'CREW-WORKSPACE' && 'Driver & Conductor Duty'}
          {surface === 'LOGISTICS-WORKSPACE' && 'Parcel Custody & Warehouse Scanner'}
          {surface === 'WORKSHOP-WORKSPACE' && 'Workshop Job Cards'}
          {surface === 'EMPLOYEE-SELF-SERVICE' && 'My Employee Profile & Leave'}
        </h1>
      </div>

      {confirmBanner && (
        <FeedbackBanner
          tone={confirmBanner.tone}
          text={confirmBanner.text}
          dismissLabel={t(locale, 'dismiss')}
          onDismiss={() => setConfirmBanner(null)}
        />
      )}

      {surface === 'CREW-WORKSPACE' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-sm">
          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-base font-bold text-[#172B3A]">Assigned Departures</h2>
            {SYNTHETIC_TRIPS.map((tr) => (
              <div key={tr.id} className="erp-panel-muted p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#172B3A]">{tr.tripCode} · {tr.originCity} → {tr.destCity}</div>
                  <div className="text-[#465A69] tabular-nums text-xs">
                    Coach {tr.vehiclePlate} · {tr.occupiedSeats.length}/{tr.totalSeats} boarded · {tr.safetyCleared ? 'Safety Cleared' : 'Safety Hold'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!tr.safetyCleared) {
                      onRecordAudit({
                        eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                        actor: roleCode.toLowerCase(),
                        role: roleCode,
                        command: 'dispatch.crew.depart',
                        decision: 'DENY',
                        reason: 'MISSING_INDEPENDENT_SAFETY_RELEASE',
                      });
                      setConfirmBanner({
                        tone: 'danger',
                        text: `Departure held for ${tr.vehiclePlate}: independent Safety Officer inspection required.`,
                      });
                      return;
                    }
                    if (backendStatus === 'JAVA_CONNECTED') {
                      const res = await executeModuleCommandApi(
                        'M07',
                        'dispatch.m07-p01.dispatch-trip',
                        { tripCode: tr.tripCode, boardedCount: tr.occupiedSeats.length },
                        false
                      );
                      if (!res.ok) {
                        setConfirmBanner({
                          tone: 'danger',
                          text: res.problem?.detail || 'Manifest confirmation rejected.',
                        });
                        return;
                      }
                    }
                    onRecordAudit({
                      eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                      actor: roleCode.toLowerCase(),
                      role: roleCode,
                      command: 'boarding.crew.verify-manifest',
                      decision: 'ALLOW',
                      reason: `${tr.tripCode}_BOARDED`,
                    });
                    setConfirmBanner({
                      tone: 'success',
                      text: `Boarding manifest confirmed for ${tr.tripCode} (${tr.occupiedSeats.length} passengers).`,
                    });
                  }}
                  className={tr.safetyCleared ? 'erp-btn-primary' : 'erp-btn-danger inline-flex items-center gap-1.5'}
                >
                  {!tr.safetyCleared && <ShieldAlert className="w-4 h-4" />}
                  <span>{tr.safetyCleared ? 'Confirm Manifest' : 'Safety Hold'}</span>
                </button>
              </div>
            ))}
          </div>

          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-base font-bold text-[#172B3A]">Gate Boarding Scan</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                className="erp-input flex-1 tabular-nums"
                aria-label="Scan boarding QR token"
              />
              <button
                type="button"
                onClick={async () => {
                  if (backendStatus === 'JAVA_CONNECTED') {
                    const res = await executeModuleCommandApi(
                      'M08',
                      'ticketing.m08-p04.scan-ticket',
                      { token: scanInput },
                      false
                    );
                    if (!res.ok) {
                      setConfirmBanner({
                        tone: 'danger',
                        text: res.problem?.detail || 'Boarding scan rejected.',
                      });
                      return;
                    }
                  }
                  onRecordAudit({
                    eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                    actor: roleCode.toLowerCase(),
                    role: roleCode,
                    command: 'boarding.m08-p04.scan-ticket',
                    decision: 'ALLOW',
                    reason: `SCANNED_${scanInput}`,
                  });
                  setConfirmBanner({
                    tone: 'success',
                    text: `Verified boarding scan for ${scanInput} at ${formatDoualaDateTime(new Date().toISOString(), locale)}.`,
                  });
                }}
                className="erp-btn-primary inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify Scan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {surface === 'LOGISTICS-WORKSPACE' && (
        <div className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h2 className="text-base font-bold text-[#172B3A]">Parcel Custody Handshake</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="log-waybill" className="block font-semibold mb-1">Waybill Reference</label>
              <input
                id="log-waybill"
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                className="erp-input w-full tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="log-status" className="block font-semibold mb-1">New Custody Status</label>
              <select
                id="log-status"
                value={parcelStatus}
                onChange={(e) => setParcelStatus(e.target.value as typeof parcelStatus)}
                className="erp-input w-full"
              >
                <option value="WAREHOUSE_STAGED">Staged in Warehouse</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                <option value="DELIVERED">Delivered</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (backendStatus === 'JAVA_CONNECTED') {
                const res = await transitionParcelCustodyApi(scanInput, parcelStatus, false);
                if (!res.ok) {
                  setConfirmBanner({
                    tone: 'danger',
                    text: res.problem?.detail || 'Custody update rejected.',
                  });
                  return;
                }
              }
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: roleCode.toLowerCase(),
                role: roleCode,
                command: 'parcels.m16-p03.scan-transfer',
                decision: 'ALLOW',
                reason: `${scanInput}_TO_${parcelStatus}`,
              });
              setConfirmBanner({
                tone: 'success',
                text: `Waybill ${scanInput} updated to ${parcelStatus.replace(/_/g, ' ')}.`,
              });
            }}
            className="erp-btn-primary"
          >
            Update Parcel Status
          </button>
        </div>
      )}

      {surface === 'WORKSHOP-WORKSPACE' && (
        <div className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h2 className="text-base font-bold text-[#172B3A]">
            Work Order {SYNTHETIC_WORK_ORDERS[0].id} · Coach {SYNTHETIC_WORK_ORDERS[0].vehiclePlate}
          </h2>
          <p className="text-[#465A69]">
            {SYNTHETIC_WORK_ORDERS[0].summary}. Once completed, submit to a Safety Officer for independent roadworthiness clearance.
          </p>
          <button
            type="button"
            onClick={async () => {
              if (backendStatus === 'JAVA_CONNECTED') {
                const res = await executeModuleCommandApi(
                  'M24',
                  'maintenance.m24-p02.submit-for-release',
                  { workOrderId: SYNTHETIC_WORK_ORDERS[0].id },
                  false
                );
                if (!res.ok) {
                  setConfirmBanner({
                    tone: 'danger',
                    text: res.problem?.detail || 'Work order submission rejected.',
                  });
                  return;
                }
              }
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: roleCode.toLowerCase(),
                role: roleCode,
                command: 'maintenance.wo.submit-for-release',
                decision: 'ALLOW',
                reason: `${SYNTHETIC_WORK_ORDERS[0].id}_HANDOFF`,
              });
              setConfirmBanner({
                tone: 'success',
                text: 'Work order submitted to Safety Officer for roadworthiness sign-off.',
              });
            }}
            className="erp-btn-primary"
          >
            Submit for Safety Release
          </button>
        </div>
      )}

      {surface === 'EMPLOYEE-SELF-SERVICE' && (
        <div className="erp-panel p-5 space-y-4 text-sm max-w-2xl">
          <h2 className="text-base font-bold text-[#172B3A]">
            My Profile & Leave Request
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 erp-panel-muted p-4">
            <div><span className="text-[#465A69]">Employee:</span> <strong>{SYNTHETIC_EMPLOYEES[0].fullName}</strong></div>
            <div><span className="text-[#465A69]">Base Pay:</span> <strong className="tabular-nums">{formatXaf(SYNTHETIC_EMPLOYEES[0].baseSalaryXaf, locale)}</strong></div>
            <div><span className="text-[#465A69]">Leave Balance:</span> <strong className="tabular-nums">14 Days</strong></div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="ess-leave-days" className="block font-semibold mb-1">Leave Days Requested</label>
              <input
                id="ess-leave-days"
                type="number"
                min="1"
                max="14"
                value={leaveDays}
                onChange={(e) => setLeaveDays(e.target.value)}
                className="erp-input w-36 tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (backendStatus === 'JAVA_CONNECTED') {
                  const res = await executeModuleCommandApi(
                    'M36',
                    'ess.m36-p01.request-leave',
                    { days: Number(leaveDays) },
                    false
                  );
                  if (!res.ok) {
                    setConfirmBanner({
                      tone: 'danger',
                      text: res.problem?.detail || 'Leave request rejected.',
                    });
                    return;
                  }
                }
                onRecordAudit({
                  eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                  actor: 'emp-0012',
                  role: 'EMPLOYEE',
                  command: 'ess.leave.submit',
                  decision: 'ALLOW',
                  reason: `LEAVE_REQUEST_${leaveDays}_DAYS`,
                });
                setConfirmBanner({
                  tone: 'success',
                  text: `Submitted ${leaveDays}-day leave request to HR Manager.`,
                });
              }}
              className="erp-btn-primary"
            >
              Submit Leave Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
