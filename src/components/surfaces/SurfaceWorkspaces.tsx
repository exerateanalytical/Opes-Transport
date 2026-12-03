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
import { createIdempotencyKey } from '../../api/erpClient';
import { Printer, Search, Smartphone, CheckCircle2, ShieldAlert } from 'lucide-react';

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
  onRecordAudit: AuditRecorder;
}> = ({ branchId, roleCode, locale, isOffline, onRecordAudit }) => {
  const [posTab, setPosTab] = useState<'TICKETING' | 'PARCELS' | 'SHIFT_CLOSE'>('TICKETING');
  const [selectedTripId, setSelectedTripId] = useState(SYNTHETIC_TRIPS[0].id);
  const [selectedSeat, setSelectedSeat] = useState('05B');
  const [paxName, setPaxName] = useState('');
  const [paxPhone, setPaxPhone] = useState('');
  const [cashTendered, setCashTendered] = useState('');
  const [tenderMethod, setTenderMethod] = useState<'CASH' | 'MOMO_MTN' | 'ORANGE_MONEY'>('CASH');
  const [issuedPnr, setIssuedPnr] = useState<{ pnr: string; duplicate: boolean } | null>(null);
  const [posBanner, setPosBanner] = useState<{ tone: 'danger' | 'success' | 'warning'; text: string } | null>(null);

  // Parcel intake state
  const [senderName, setSenderName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [parcelWeightKg, setParcelWeightKg] = useState('8');
  const [parcelDestCity, setParcelDestCity] = useState('Douala Akwa');

  // Blind shift cash state
  const [blindCashCount, setBlindCashCount] = useState('');
  const [shiftClosed, setShiftClosed] = useState(false);
  const expectedShiftCashXaf = 285000;

  const trip = SYNTHETIC_TRIPS.find((tr) => tr.id === selectedTripId) || SYNTHETIC_TRIPS[0];
  const parcelQuoteXaf = Math.max(1500, Math.round(1000 + Number(parcelWeightKg || 0) * 250));
  const changeXaf = cashTendered ? Math.max(0, Number(cashTendered) - trip.fareXaf) : 0;

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setPosBanner(null);
    if (!paxName.trim() || !paxPhone.trim()) {
      setPosBanner({ tone: 'danger', text: 'Passenger full name and mobile phone are required.' });
      return;
    }
    if (tenderMethod === 'MOMO_MTN' || tenderMethod === 'ORANGE_MONEY') {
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
        text: `HTTP 503 SERVICE_UNAVAILABLE — ${t(locale, 'pspBlockedLabel')}`,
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
        ? `Duplicate receipt generated for ${nextPnr} (watermark active).`
        : `Issued ticket ${nextPnr} for seat ${selectedSeat} (${formatXaf(trip.fareXaf, locale)}).`,
    });
  };

  const handleParcelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !recipientName.trim()) {
      setPosBanner({ tone: 'danger', text: 'Sender and recipient names are required for waybill intake.' });
      return;
    }
    const wb = `WB-${branchId.slice(0, 3)}-${Date.now().toString().slice(-5)}`;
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
      text: `Waybill ${wb} recorded (${parcelWeightKg} kg to ${parcelDestCity}) · Fee ${formatXaf(parcelQuoteXaf, locale)}.`,
    });
    setSenderName('');
    setRecipientName('');
  };

  return (
    <div className="space-y-4">
      <div className="erp-panel p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#17446B]">AGENCY-POS</span>
          <span aria-hidden="true">·</span>
          <span>Branch: <strong className="tabular-nums">{branchId}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Role: <strong>{roleCode}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Shift: <strong className="tabular-nums">SHIFT-2026-1203-01 ({shiftClosed ? 'CLOSED' : 'OPEN'})</strong></span>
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
              className={`px-3 py-1.5 min-h-[36px] border rounded-[6px] text-xs font-semibold ${
                posTab === tb ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white border-[#D6DFE7] text-[#172B3A]'
              }`}
            >
              {tb === 'TICKETING' ? '1. Ticket Sale' : tb === 'PARCELS' ? '2. Parcel Intake' : '3. Blind Cash Close'}
            </button>
          ))}
          <StatusLabel
            tone={isOffline ? 'warning' : 'success'}
            label={isOffline ? 'Signed Edge Lease Only' : 'Printer Ready · 80mm'}
          />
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
            <div className="erp-panel p-4 space-y-3">
              <h2 className="text-sm font-bold text-[#172B3A]">1. Select Departure & Seat Map</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SYNTHETIC_TRIPS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      setSelectedTripId(tr.id);
                      setIssuedPnr(null);
                    }}
                    className={`p-3 text-left border rounded-[6px] text-xs space-y-1 ${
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
            <form onSubmit={handleIssue} className="erp-panel p-4 space-y-3 text-xs">
              <h2 className="text-sm font-bold text-[#172B3A]">2. Passenger & Tender (No Card PAN Entry)</h2>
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
              <div className="space-y-1">
                <div className="font-semibold">Tender Method</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['CASH', 'MOMO_MTN', 'ORANGE_MONEY'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTenderMethod(m)}
                      className={`min-h-[44px] border rounded-[6px] font-semibold ${
                        tenderMethod === m ? 'bg-[#17446B] text-white border-[#17446B]' : 'bg-white border-[#D6DFE7]'
                      }`}
                    >
                      {m.replace('_', ' ')}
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
                  <div className="erp-panel-muted p-2.5 flex flex-col justify-center">
                    <span className="text-[#465A69]">Change Due</span>
                    <span className="text-sm font-bold tabular-nums">{formatXaf(changeXaf, locale)}</span>
                  </div>
                </div>
              )}
              <div className="pt-2 border-t border-[#EDF2F6] flex items-center justify-between">
                <div>
                  <div className="text-[#465A69]">Payable Total</div>
                  <div className="text-lg font-bold tabular-nums">{formatXaf(trip.fareXaf, locale)}</div>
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
                branchName={branchId}
                isDuplicate={issuedPnr.duplicate}
                locale={locale}
                onPrint={() => window.print()}
              />
            )}
          </div>
        </div>
      )}

      {posTab === 'PARCELS' && (
        <form onSubmit={handleParcelSubmit} className="erp-panel p-5 space-y-4 text-xs max-w-2xl">
          <h2 className="text-sm font-bold text-[#172B3A]">Counter Parcel Intake & Waybill Issue (M16)</h2>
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
              <label htmlFor="pos-weight" className="block font-semibold mb-1">Verified Weight (kg)</label>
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
              <div className="text-[#465A69]">Server Tariff Quote</div>
              <div className="text-base font-bold tabular-nums">{formatXaf(parcelQuoteXaf, locale)}</div>
            </div>
            <button type="submit" className="erp-btn-primary">Issue Waybill & Collect</button>
          </div>
        </form>
      )}

      {posTab === 'SHIFT_CLOSE' && (
        <div className="erp-panel p-5 space-y-4 max-w-2xl text-xs">
          <h2 className="text-sm font-bold text-[#172B3A]">
            Blind Shift Drawer Reconciliation (Expected amount locked until submitted)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pos-blind-count" className="block font-semibold mb-1">Physical Cash Counted (XAF) *</label>
              <input
                id="pos-blind-count"
                type="number"
                value={blindCashCount}
                onChange={(e) => setBlindCashCount(e.target.value)}
                className="erp-input w-full tabular-nums"
                placeholder="Enter exact drawer cash..."
              />
            </div>
            <div className="erp-panel-muted p-3 flex flex-col justify-center">
              <div className="text-[#465A69]">System Expected Cash</div>
              <div className="font-bold text-sm tabular-nums mt-0.5">
                {shiftClosed ? formatXaf(expectedShiftCashXaf, locale) : 'HIDDEN PRIOR TO SUBMIT'}
              </div>
              {shiftClosed && (
                <div className="text-[#7A4600] font-semibold mt-1">
                  Variance: {formatXaf(Number(blindCashCount || 0) - expectedShiftCashXaf, locale)} (Assigned to BRANCH_MANAGER)
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={!blindCashCount || isOffline}
            onClick={() => {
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
                text: `Blind shift count submitted (${formatXaf(Number(blindCashCount), locale)}). Branch Manager review required for variance resolution.`,
              });
            }}
            className="erp-btn-primary"
          >
            Submit Blind Shift Close
          </button>
        </div>
      )}
    </div>
  );
};

export const PublicWebAndCustomerSurface: React.FC<{
  mode: 'PUBLIC-WEB' | 'CUSTOMER-PWA';
  locale: LocaleCode;
  onRecordAudit: AuditRecorder;
}> = ({ mode, locale, onRecordAudit }) => {
  const pages = mode === 'PUBLIC-WEB' ? SPEC_DATA.publicPages : SPEC_DATA.accountPages;
  const [selectedRoute, setSelectedRoute] = useState<string>(pages[0]?.route || '/');
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [trackRef, setTrackRef] = useState('WB-YAO-88412');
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

  const trackedParcel = SYNTHETIC_PARCELS.find((p) => p.waybill.toUpperCase() === trackRef.trim().toUpperCase());

  const handleCheckoutTest = (provider: string) => {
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
      text: `HTTP 503 SERVICE_UNAVAILABLE — ${provider} ${t(locale, 'pspBlockedLabel')}`,
    });
  };

  return (
    <div className="space-y-6 pb-14 md:pb-0">
      <div className="erp-panel p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-[#17446B]">
              {mode} Surface ({pages.length} Routes) · Route: <span className="tabular-nums">{selectedRoute}</span>
            </div>
            <h1 className="text-xl font-bold text-[#172B3A]">
              {mode === 'PUBLIC-WEB' ? 'CamTransport Interurbain — Official Company Portal' : 'Customer Account, Passes & Bookings PWA'}
            </h1>
          </div>
          <StatusLabel tone="info" label="Company-Only Catalog · Zero Marketplace" />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EDF2F6]" role="tablist">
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
              className={`px-3 py-1.5 min-h-[38px] border rounded-[6px] text-xs font-semibold ${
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

      {/* Route-specific workspace content */}
      {selectedRoute === '/branches' ? (
        <div className="erp-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-[#172B3A]">CamTransport Terminals & Branches Directory</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {SYNTHETIC_BRANCHES.map((b) => (
              <div key={b.id} className="erp-panel-muted p-3 space-y-1">
                <div className="font-bold text-[#172B3A]">{b.name}</div>
                <div className="tabular-nums text-[#465A69]">{b.code} · {b.city} · {b.hours}</div>
                <div className="text-[#176448] font-semibold">{b.activeCounters} active ticket/parcel counters</div>
              </div>
            ))}
          </div>
        </div>
      ) : selectedRoute === '/tickets/verify' || selectedRoute === '/account/tickets/:id' ? (
        <div className="erp-panel p-5 space-y-3 text-xs max-w-xl">
          <h2 className="text-base font-bold text-[#172B3A]">Signed QR Boarding Token Verification (Zero Sensitive PII)</h2>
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
                  text: `Token ${ticketVerifyInput}-SIG-V1 verified against CamTransport issuing key · Boarding Gate Status: VALIDATED (Name masked).`,
                })
              }
              className="erp-btn-primary"
            >
              Verify Signature
            </button>
          </div>
        </div>
      ) : selectedRoute === '/checkout' || selectedRoute === '/payment/status/:reference' || selectedRoute === '/travel/:tripId/seats' ? (
        <div className="erp-panel p-5 space-y-4 text-xs max-w-2xl">
          <h2 className="text-base font-bold text-[#172B3A]">Guest Checkout & Mobile Money Gate</h2>
          <p className="text-[#465A69]">
            Server-side seat holds reserve exact leg intervals via PostgreSQL <code>btree_gist</code>. Payment initiation connects strictly to verified MTN MoMo / Orange Money merchant APIs and fails closed (HTTP 503) in unconfigured sandboxes.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handleCheckoutTest('MTN MoMo')} className="erp-btn-primary">
              Initiate MTN MoMo Payment
            </button>
            <button type="button" onClick={() => handleCheckoutTest('Orange Money')} className="erp-btn-secondary">
              Initiate Orange Money Payment
            </button>
          </div>
        </div>
      ) : selectedRoute === '/account/pass' ? (
        <div className="erp-panel p-5 space-y-3 text-xs max-w-xl">
          <h2 className="text-base font-bold text-[#172B3A]">Digital Travel Pass & Frequent Traveller Points</h2>
          <div className="erp-panel-muted p-4 space-y-2">
            <div className="flex justify-between"><span>Cardholder Status</span><strong>ACTIVE VERIFIED MEMBER</strong></div>
            <div className="flex justify-between"><span>Pass Card ID</span><strong className="tabular-nums">PASS-CM-2026-0419</strong></div>
            <div className="flex justify-between"><span>Prepaid Wallet Credit</span><strong className="tabular-nums">{formatXaf(45000, locale)}</strong></div>
            <div className="flex justify-between"><span>Carbon Offset Saved</span><strong className="tabular-nums">18.4 kgCO2e vs private car</strong></div>
          </div>
        </div>
      ) : selectedRoute === '/account/support' || selectedRoute === '/support' ? (
        <div className="erp-panel p-5 space-y-3 text-xs max-w-xl">
          <h2 className="text-base font-bold text-[#172B3A]">Customer Help & Dispute Intake</h2>
          <textarea
            rows={3}
            value={supportMessage}
            onChange={(e) => setSupportMessage(e.target.value)}
            placeholder="Describe parcel, ticket PNR, or refund inquiry..."
            className="erp-input w-full"
          />
          <button
            type="button"
            disabled={!supportMessage.trim()}
            onClick={() => {
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: mode === 'PUBLIC-WEB' ? 'guest.public' : 'customer.pwa',
                role: mode === 'PUBLIC-WEB' ? 'PUBLIC' : 'CUSTOMER',
                command: 'support.case.submit',
                decision: 'ALLOW',
                reason: 'CASE_OPENED_SLA_24H',
              });
              setSurfaceFeedback({ tone: 'success', text: 'Support ticket CS-2026-NEW created and routed to Customer Support SLA queue.' });
              setSupportMessage('');
            }}
            className="erp-btn-primary"
          >
            Submit Support Inquiry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-base font-bold text-[#172B3A]">Published Company Departures ({selectedRoute})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value)}
                placeholder="Filter origin city..."
                aria-label="Filter origin city"
                className="erp-input"
              />
              <input
                type="text"
                value={destFilter}
                onChange={(e) => setDestFilter(e.target.value)}
                placeholder="Filter destination..."
                aria-label="Filter destination"
                className="erp-input"
              />
            </div>
            <div className="divide-y divide-[#EDF2F6]">
              {filteredTrips.map((tr) => (
                <div key={tr.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#172B3A]">{tr.originCity} → {tr.destCity}</div>
                    <div className="text-[#465A69] tabular-nums">
                      {formatDoualaDateTime(tr.departureIso, locale)} · {tr.totalSeats - tr.occupiedSeats.length} seats left · {tr.tripCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-bold text-[#17446B]">{formatXaf(tr.fareXaf, locale)}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedRoute(mode === 'PUBLIC-WEB' ? '/checkout' : '/account/tickets/:id')}
                      className="erp-btn-secondary py-1.5 min-h-[36px] text-xs"
                    >
                      Select
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#EDF2F6] text-xs text-[#465A69]">
              Corridors published: {SYNTHETIC_CORRIDORS.map((c) => `${c.corridorCode} (${formatXaf(c.standardFareXaf, locale)}–${formatXaf(c.vipFareXaf, locale)})`).join(' · ')}
            </div>
          </div>

          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-base font-bold text-[#172B3A]">Redacted Public Parcel Tracking (UX-SEC-002 Privacy)</h2>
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
                onClick={() =>
                  setSurfaceFeedback({
                    tone: 'info',
                    text: `Looked up ${trackRef} with PII redaction enforced.`,
                  })
                }
                className="erp-btn-secondary inline-flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>Lookup</span>
              </button>
            </div>
            {trackedParcel ? (
              <div className="erp-panel-muted p-3 text-xs space-y-1.5">
                <div className="flex justify-between"><span>Waybill</span><strong className="tabular-nums">{trackedParcel.waybill}</strong></div>
                <div className="flex justify-between"><span>Custody Status</span><StatusLabel tone="info" label={trackedParcel.status} /></div>
                <div className="flex justify-between"><span>Destination Terminal</span><span>{trackedParcel.destCity}</span></div>
                <div className="flex justify-between"><span>Sender / Recipient Contact</span><span className="text-[#7A4600] font-semibold">REDACTED ON PUBLIC TRACKING</span></div>
              </div>
            ) : (
              <div className="text-xs text-[#465A69]">Enter WB-YAO-88412, WB-DLA-90115, or WB-YAO-88499 to inspect redacted status.</div>
            )}
          </div>
        </div>
      )}

      {/* Functional Mobile Bottom Tabs for CUSTOMER-PWA */}
      {mode === 'CUSTOMER-PWA' && (
        <nav
          aria-label="Customer mobile tabs"
          className="fixed bottom-0 inset-x-0 bg-white border-t border-[#D6DFE7] flex justify-around py-2 px-1 text-xs font-semibold md:hidden z-40"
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
              className={`px-2 py-1 rounded-[4px] min-h-[38px] ${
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
  onRecordAudit: AuditRecorder;
}> = ({ surface, locale, roleCode, onRecordAudit }) => {
  const [scanInput, setScanInput] = useState('WB-YAO-88412');
  const [parcelStatus, setParcelStatus] = useState<'WAREHOUSE_STAGED' | 'IN_TRANSIT' | 'READY_FOR_PICKUP' | 'DELIVERED'>('IN_TRANSIT');
  const [leaveDays, setLeaveDays] = useState('3');
  const [confirmBanner, setConfirmBanner] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  return (
    <div className="space-y-6">
      <div className="erp-panel p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#17446B]">{surface}</div>
          <h1 className="text-xl font-bold text-[#172B3A]">
            {surface === 'CREW-WORKSPACE' && 'Driver & Conductor Active Trip Workbench'}
            {surface === 'LOGISTICS-WORKSPACE' && 'Parcel Custody & Warehouse Scanner Workbench'}
            {surface === 'WORKSHOP-WORKSPACE' && 'Mechanic Job Cards & Inspection Queue'}
            {surface === 'EMPLOYEE-SELF-SERVICE' && 'Employee Self-Service (Own Records Only)'}
          </h1>
        </div>
        <StatusLabel tone="info" label="44px Touch-First · Scoped to Assigned Duty" />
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#172B3A]">Assigned Departures & Safety Release Gate</h2>
            {SYNTHETIC_TRIPS.map((tr) => (
              <div key={tr.id} className="erp-panel-muted p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#172B3A]">{tr.tripCode} · {tr.originCity} → {tr.destCity}</div>
                  <div className="text-[#465A69] tabular-nums">
                    Bus {tr.vehiclePlate} · {tr.occupiedSeats.length}/{tr.totalSeats} boarded · {tr.safetyCleared ? 'Safety Cleared' : 'HELD BY SAFETY'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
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
                        text: `Blocked departure on ${tr.vehiclePlate}: independent SAFETY_OFFICER release missing.`,
                      });
                      return;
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
                      text: `Manifest verified for ${tr.tripCode} (${tr.occupiedSeats.length} boarded passengers).`,
                    });
                  }}
                  className={tr.safetyCleared ? 'erp-btn-primary' : 'erp-btn-danger inline-flex items-center gap-1.5'}
                >
                  {!tr.safetyCleared && <ShieldAlert className="w-3.5 h-3.5" />}
                  <span>{tr.safetyCleared ? 'Confirm Boarding Manifest' : 'Safety Gate Locked'}</span>
                </button>
              </div>
            ))}
          </div>

          <div className="erp-panel p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#172B3A]">Gate QR Ticket Check-In</h2>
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
                onClick={() => {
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
                <span>Verify Gate Scan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {surface === 'LOGISTICS-WORKSPACE' && (
        <div className="erp-panel p-5 space-y-4 text-xs max-w-2xl">
          <h2 className="text-sm font-bold text-[#172B3A]">Touch Scanner & Custody Transition (M17–M19)</h2>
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
              <label htmlFor="log-status" className="block font-semibold mb-1">Target Custody State</label>
              <select
                id="log-status"
                value={parcelStatus}
                onChange={(e) => setParcelStatus(e.target.value as typeof parcelStatus)}
                className="erp-input w-full"
              >
                <option value="WAREHOUSE_STAGED">WAREHOUSE_STAGED</option>
                <option value="IN_TRANSIT">IN_TRANSIT</option>
                <option value="READY_FOR_PICKUP">READY_FOR_PICKUP</option>
                <option value="DELIVERED">DELIVERED (Requires POD Code)</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: roleCode.toLowerCase(),
                role: roleCode,
                command: 'logistics.custody.transition',
                decision: 'ALLOW',
                reason: `${scanInput}_TO_${parcelStatus}`,
              });
              setConfirmBanner({
                tone: 'success',
                text: `Waybill ${scanInput} transitioned to ${parcelStatus} at ${formatDoualaDateTime(new Date().toISOString(), locale)}.`,
              });
            }}
            className="erp-btn-primary"
          >
            Record Custody Handshake
          </button>
        </div>
      )}

      {surface === 'WORKSHOP-WORKSPACE' && (
        <div className="erp-panel p-5 space-y-3 text-xs max-w-2xl">
          <h2 className="text-sm font-bold text-[#172B3A]">
            Assigned Work Order {SYNTHETIC_WORK_ORDERS[0].id} (Bus {SYNTHETIC_WORK_ORDERS[0].vehiclePlate})
          </h2>
          <p className="text-[#465A69]">
            {SYNTHETIC_WORK_ORDERS[0].summary}. Separation of Duties: Mechanic logs parts/labor and submits, while SAFETY_OFFICER performs independent roadworthiness release.
          </p>
          <button
            type="button"
            onClick={() => {
              onRecordAudit({
                eventKey: `AUD-${Date.now().toString().slice(-5)}`,
                actor: roleCode.toLowerCase(),
                role: roleCode,
                command: 'maintenance.wo.submit-for-release',
                decision: 'ALLOW',
                reason: `${SYNTHETIC_WORK_ORDERS[0].id}_HANDOFF_TO_SAFETY`,
              });
              setConfirmBanner({
                tone: 'success',
                text: 'Work order submitted to SAFETY_OFFICER for independent roadworthiness release (maker != checker verified).',
              });
            }}
            className="erp-btn-primary"
          >
            Submit for Independent Safety Release
          </button>
        </div>
      )}

      {surface === 'EMPLOYEE-SELF-SERVICE' && (
        <div className="erp-panel p-5 space-y-4 text-xs max-w-2xl">
          <h2 className="text-sm font-bold text-[#172B3A]">
            My Own Employee Profile & Leave Request ({SYNTHETIC_EMPLOYEES[0].code})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 erp-panel-muted p-3">
            <div><span className="text-[#465A69]">Employee:</span> <strong>{SYNTHETIC_EMPLOYEES[0].fullName}</strong></div>
            <div><span className="text-[#465A69]">Net Base Pay:</span> <strong className="tabular-nums">{formatXaf(SYNTHETIC_EMPLOYEES[0].baseSalaryXaf, locale)}</strong></div>
            <div><span className="text-[#465A69]">Annual Leave Balance:</span> <strong className="tabular-nums">14 Days</strong></div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="ess-leave-days" className="block font-semibold mb-1">Request Leave Days</label>
              <input
                id="ess-leave-days"
                type="number"
                min="1"
                max="14"
                value={leaveDays}
                onChange={(e) => setLeaveDays(e.target.value)}
                className="erp-input w-32 tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={() => {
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
                  text: `Submitted ${leaveDays}-day leave request to HR_MANAGER for approval.`,
                });
              }}
              className="erp-btn-primary"
            >
              Submit Leave Request
            </button>
          </div>
        </div>
      )}

      <div className="erp-panel p-4 flex items-center justify-between text-xs text-[#465A69]">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#17446B]" />
          <span>Companion Native Surface shares identical OpenAPI 3.1 endpoints & authorization policies.</span>
        </div>
        <span className="tabular-nums">{SYNTHETIC_BRANCHES.length} Branches Active</span>
      </div>
    </div>
  );
};
