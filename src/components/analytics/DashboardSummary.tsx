import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ArrowUpRight, Bus, ChevronDown, ChevronUp, Package, Users } from 'lucide-react';
import { useErpStore } from '../../store/ErpUnifiedStore';
import { SYNTHETIC_BRANCHES } from '../../data/domainSeedData';
import { LocaleCode } from '../../i18n/translations';

export interface DashboardSummaryProps {
  branchId: string;
  roleCode: string;
  locale: LocaleCode;
  onNavigateModule: (moduleId: string, pageId?: string) => void;
}

const FLEET_COLORS: Record<string, string> = {
  CLEARED: '#176448',
  INSPECTION_DUE: '#C26D1F',
  WORKSHOP_HOLD: '#A12222',
};

const PARCEL_STAGE_COLORS: Record<string, string> = {
  ACCEPTED: '#465A69',
  WAREHOUSE_STAGED: '#2A629A',
  IN_TRANSIT: '#17446B',
  READY_FOR_PICKUP: '#C26D1F',
  DELIVERED: '#176448',
};

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  branchId,
  roleCode,
  locale,
  onNavigateModule,
}) => {
  const store = useErpStore();
  const [passengerView, setPassengerView] = useState<'DAILY' | 'CORRIDOR'>('DAILY');
  const [scopeMode, setScopeMode] = useState<'NETWORK' | 'BRANCH'>('NETWORK');
  const [expanded, setExpanded] = useState<boolean>(true);

  const isFr = locale.startsWith('fr');
  const branchName = useMemo(
    () => SYNTHETIC_BRANCHES.find((b) => b.id === branchId)?.name || branchId,
    [branchId]
  );

  // Scoped datasets (live synced with ErpUnifiedStore)
  const scopedTrips = useMemo(
    () =>
      scopeMode === 'BRANCH'
        ? store.trips.filter((tr) => tr.originBranchId === branchId)
        : store.trips,
    [store.trips, scopeMode, branchId]
  );

  const scopedParcels = useMemo(
    () =>
      scopeMode === 'BRANCH'
        ? store.parcels.filter((p) => p.originBranchId === branchId)
        : store.parcels,
    [store.parcels, scopeMode, branchId]
  );

  const scopedVehicles = useMemo(
    () =>
      scopeMode === 'BRANCH'
        ? store.vehicles.filter((v) => v.homeBranchId === branchId)
        : store.vehicles,
    [store.vehicles, scopeMode, branchId]
  );

  // 1. Daily Passenger Volume + Live Corridor Breakdown
  const livePassengersToday = useMemo(() => {
    const tripSeats = scopedTrips.reduce((sum, tr) => sum + tr.occupiedSeats.length, 0);
    const activeBookingSeats = store.bookings
      .filter((b) => b.status !== 'CANCELLED')
      .reduce((sum, b) => sum + b.seats.length, 0);
    return Math.max(tripSeats, tripSeats + Math.max(0, activeBookingSeats - 1));
  }, [scopedTrips, store.bookings]);

  const totalSeatCapacity = useMemo(
    () => scopedTrips.reduce((sum, tr) => sum + tr.totalSeats, 0),
    [scopedTrips]
  );

  const loadFactorPct = totalSeatCapacity > 0 ? Math.round((livePassengersToday / totalSeatCapacity) * 100) : 0;

  const dailyPassengerSeries = useMemo(() => {
    const scale = scopeMode === 'BRANCH' ? 0.42 : 1;
    const base = [
      { day: isFr ? 'Sam' : 'Sat', passengers: Math.round(612 * scale), capacity: Math.round(720 * scale) },
      { day: isFr ? 'Dim' : 'Sun', passengers: Math.round(668 * scale), capacity: Math.round(720 * scale) },
      { day: isFr ? 'Lun' : 'Mon', passengers: Math.round(540 * scale), capacity: Math.round(680 * scale) },
      { day: isFr ? 'Mar' : 'Tue', passengers: Math.round(508 * scale), capacity: Math.round(680 * scale) },
      { day: isFr ? 'Mer' : 'Wed', passengers: Math.round(565 * scale), capacity: Math.round(680 * scale) },
      { day: isFr ? 'Jeu' : 'Thu', passengers: Math.round(594 * scale), capacity: Math.round(720 * scale) },
      {
        day: isFr ? 'Auj.' : 'Today',
        passengers: Math.round(480 * scale) + livePassengersToday,
        capacity: Math.round(560 * scale) + totalSeatCapacity,
      },
    ];
    return base;
  }, [scopeMode, isFr, livePassengersToday, totalSeatCapacity]);

  const corridorPassengerSeries = useMemo(() => {
    return scopedTrips.slice(0, 6).map((tr) => ({
      corridor: `${tr.originCity.slice(0, 3).toUpperCase()}→${tr.destCity.slice(0, 3).toUpperCase()}`,
      fullLabel: `${tr.originCity} → ${tr.destCity}`,
      passengers: tr.occupiedSeats.length,
      capacity: tr.totalSeats,
    }));
  }, [scopedTrips]);

  // 2. Parcel Transit Status
  const parcelStatusSeries = useMemo(() => {
    const stages: { key: string; label: string }[] = [
      { key: 'ACCEPTED', label: isFr ? 'Déposé' : 'Accepted' },
      { key: 'WAREHOUSE_STAGED', label: isFr ? 'Entrepôt' : 'Staged' },
      { key: 'IN_TRANSIT', label: isFr ? 'En transit' : 'In Transit' },
      { key: 'READY_FOR_PICKUP', label: isFr ? 'Retrait' : 'Pickup' },
      { key: 'DELIVERED', label: isFr ? 'Livré' : 'Delivered' },
    ];
    return stages.map((st) => ({
      stage: st.label,
      key: st.key,
      count: scopedParcels.filter((p) => p.status === st.key).length,
      fill: PARCEL_STAGE_COLORS[st.key] || '#17446B',
    }));
  }, [scopedParcels, isFr]);

  const inTransitParcels = useMemo(
    () => scopedParcels.filter((p) => p.status === 'IN_TRANSIT' || p.status === 'WAREHOUSE_STAGED').length,
    [scopedParcels]
  );

  const totalParcelWeightKg = useMemo(
    () => scopedParcels.reduce((sum, p) => sum + p.weightKg, 0),
    [scopedParcels]
  );

  // 3. Current Fleet Availability
  const fleetBreakdown = useMemo(() => {
    const cleared = scopedVehicles.filter((v) => v.safetyStatus === 'CLEARED').length;
    const inspectionDue = scopedVehicles.filter((v) => v.safetyStatus === 'INSPECTION_DUE').length;
    const workshopHold = scopedVehicles.filter((v) => v.safetyStatus === 'WORKSHOP_HOLD').length;
    return [
      { key: 'CLEARED', name: isFr ? 'Disponible' : 'Cleared / Ready', value: cleared, color: FLEET_COLORS.CLEARED, swatchClass: 'bg-[#176448]' },
      { key: 'INSPECTION_DUE', name: isFr ? 'Inspection due' : 'Inspection Due', value: inspectionDue, color: FLEET_COLORS.INSPECTION_DUE, swatchClass: 'bg-[#C26D1F]' },
      { key: 'WORKSHOP_HOLD', name: isFr ? 'Atelier' : 'Workshop Hold', value: workshopHold, color: FLEET_COLORS.WORKSHOP_HOLD, swatchClass: 'bg-[#A12222]' },
    ];
  }, [scopedVehicles, isFr]);

  const fleetReadyCount = fleetBreakdown[0]?.value ?? 0;
  const fleetAvailabilityPct =
    scopedVehicles.length > 0 ? Math.round((fleetReadyCount / scopedVehicles.length) * 100) : 0;
  const totalFleetSeats = useMemo(
    () => scopedVehicles.reduce((sum, v) => sum + v.capacitySeats, 0),
    [scopedVehicles]
  );

  return (
    <section
      aria-labelledby="dashboard-summary-heading"
      className="erp-panel overflow-hidden"
    >
      {/* Header Toolbar */}
      <div className="px-5 py-4 border-b border-[#EDF2F6] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="dashboard-summary-heading" className="text-base font-bold text-[#172B3A]">
            {isFr ? 'Synthèse Transport & Exploitation en Direct' : 'Live Transport Operations Summary'}
          </h2>
          <p className="text-xs text-[#465A69] tabular-nums">
            {scopeMode === 'NETWORK'
              ? isFr
                ? `Réseau Interurbain complet · ${scopedTrips.length} départs · ${scopedVehicles.length} autocars`
                : `Full Interurban Network · ${scopedTrips.length} departures · ${scopedVehicles.length} coaches`
              : `${branchName} · ${scopedTrips.length} ${isFr ? 'départs' : 'departures'} · ${scopedVehicles.length} ${isFr ? 'autocars' : 'coaches'}`}
            <span aria-hidden="true"> · </span>
            <span>{roleCode.replace(/_/g, ' ')}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Interactive Scope Segmented Control */}
          <div
            role="group"
            aria-label={isFr ? 'Périmètre des indicateurs' : 'Metrics scope'}
            className="inline-flex items-center p-0.5 bg-[#EDF2F6] rounded-[6px]"
          >
            <button
              type="button"
              onClick={() => setScopeMode('NETWORK')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[5px] whitespace-nowrap transition-colors ${
                scopeMode === 'NETWORK'
                  ? 'bg-white text-[#17446B] shadow-xs'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              {isFr ? 'Tout le réseau' : 'All Network'}
            </button>
            <button
              type="button"
              onClick={() => setScopeMode('BRANCH')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[5px] whitespace-nowrap transition-colors ${
                scopeMode === 'BRANCH'
                  ? 'bg-white text-[#17446B] shadow-xs'
                  : 'text-[#465A69] hover:text-[#172B3A]'
              }`}
            >
              {isFr ? 'Agence active' : 'Current Branch'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="erp-btn-secondary min-h-[36px] px-3 text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFr ? 'Réduire' : 'Collapse'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFr ? 'Afficher' : 'Expand'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact KPI Strip (always visible even when charts collapsed) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EDF2F6] bg-[#F9FBFD]">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-[#465A69]">
              {isFr ? 'Volume Passagers (Auj.)' : 'Daily Passenger Volume'}
            </div>
            <div className="text-xl font-bold text-[#172B3A] tabular-nums">
              {dailyPassengerSeries[dailyPassengerSeries.length - 1]?.passengers.toLocaleString()}
            </div>
            <div className="text-xs text-[#465A69] tabular-nums">
              {isFr ? 'Remplissage en direct' : 'Live load factor'}: {loadFactorPct}% ({livePassengersToday}/{totalSeatCapacity})
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('M07')}
            className="text-xs font-semibold text-[#17446B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{isFr ? 'Billets' : 'Ticketing'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-[#465A69]">
              {isFr ? 'Statut Transit Colis' : 'Parcel Transit Pipeline'}
            </div>
            <div className="text-xl font-bold text-[#172B3A] tabular-nums">
              {scopedParcels.length} {isFr ? 'colis' : 'waybills'}
            </div>
            <div className="text-xs text-[#465A69] tabular-nums">
              {inTransitParcels} {isFr ? 'en cours' : 'active transit'} · {totalParcelWeightKg} kg
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('M17')}
            className="text-xs font-semibold text-[#17446B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{isFr ? 'Suivi Colis' : 'Parcels'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-[#465A69]">
              {isFr ? 'Disponibilité Flotte' : 'Current Fleet Availability'}
            </div>
            <div className="text-xl font-bold text-[#176448] tabular-nums">
              {fleetAvailabilityPct}%
            </div>
            <div className="text-xs text-[#465A69] tabular-nums">
              {fleetReadyCount}/{scopedVehicles.length} {isFr ? 'autocars prêts' : 'coaches ready'} · {totalFleetSeats} {isFr ? 'sièges' : 'seats'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('M05')}
            className="text-xs font-semibold text-[#17446B] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{isFr ? 'Flotte' : 'Fleet'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Recharts 3-Column Visual Grid */}
      {expanded && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#EDF2F6] border-t border-[#EDF2F6]">
          {/* Chart 1: Daily Passenger Volume (5 cols) */}
          <div className="lg:col-span-5 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#17446B] shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#172B3A]">
                  {isFr ? 'Volume Passagers Journalier' : 'Daily Passenger Volume'}
                </h3>
              </div>
              <div className="inline-flex items-center p-0.5 bg-[#EDF2F6] rounded-[5px]">
                <button
                  type="button"
                  onClick={() => setPassengerView('DAILY')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-[4px] whitespace-nowrap transition-colors ${
                    passengerView === 'DAILY'
                      ? 'bg-white text-[#17446B]'
                      : 'text-[#465A69] hover:text-[#172B3A]'
                  }`}
                >
                  {isFr ? '7 jours' : '7 Days'}
                </button>
                <button
                  type="button"
                  onClick={() => setPassengerView('CORRIDOR')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-[4px] whitespace-nowrap transition-colors ${
                    passengerView === 'CORRIDOR'
                      ? 'bg-white text-[#17446B]'
                      : 'text-[#465A69] hover:text-[#172B3A]'
                  }`}
                >
                  {isFr ? 'Corridors' : 'Corridors'}
                </button>
              </div>
            </div>

            <div className="h-[210px] w-full min-w-0">
              {passengerView === 'DAILY' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyPassengerSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5ECF2" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#465A69' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#465A69' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D6DFE7',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="capacity"
                      name={isFr ? 'Capacité sièges' : 'Seat Capacity'}
                      stroke="#94A9BC"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="#EDF2F6"
                      fillOpacity={0.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="passengers"
                      name={isFr ? 'Passagers transportés' : 'Passengers Carried'}
                      stroke="#17446B"
                      strokeWidth={2}
                      fill="#17446B"
                      fillOpacity={0.14}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : corridorPassengerSeries.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={corridorPassengerSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5ECF2" vertical={false} />
                    <XAxis dataKey="corridor" tick={{ fontSize: 11, fill: '#465A69' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#465A69' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D6DFE7',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="capacity" name={isFr ? 'Capacité' : 'Capacity'} fill="#D6DFE7" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="passengers" name={isFr ? 'Sièges occupés' : 'Booked Seats'} fill="#17446B" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#465A69]">
                  {isFr ? 'Aucun départ programmé sur cette agence.' : 'No scheduled departures for this branch.'}
                </div>
              )}
            </div>
          </div>

          {/* Chart 2: Parcel Transit Status (4 cols) */}
          <div className="lg:col-span-4 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[#17446B] shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#172B3A]">
                  {isFr ? 'Statut Transit Colis' : 'Parcel Transit Status'}
                </h3>
              </div>
              <span className="text-xs text-[#465A69] tabular-nums">
                {scopedParcels.length} {isFr ? 'total' : 'total'}
              </span>
            </div>

            <div className="h-[210px] w-full min-w-0">
              {scopedParcels.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={parcelStatusSeries}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5ECF2" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#465A69' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      width={74}
                      tick={{ fontSize: 11, fill: '#172B3A' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D6DFE7',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name={isFr ? 'Colis' : 'Parcels'}
                      radius={[0, 4, 4, 0]}
                      barSize={20}
                    >
                      {parcelStatusSeries.map((entry) => (
                        <Cell key={entry.key} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#465A69]">
                  {isFr ? 'Aucun colis enregistré sur ce périmètre.' : 'No parcels recorded in this scope.'}
                </div>
              )}
            </div>
          </div>

          {/* Chart 3: Current Fleet Availability (3 cols) */}
          <div className="lg:col-span-3 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bus className="w-4 h-4 text-[#17446B] shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#172B3A]">
                  {isFr ? 'Disponibilité Flotte' : 'Fleet Availability'}
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#176448] tabular-nums">
                {fleetAvailabilityPct}%
              </span>
            </div>

            <div className="h-[145px] w-full min-w-0">
              {scopedVehicles.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fleetBreakdown.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={64}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {fleetBreakdown
                        .filter((item) => item.value > 0)
                        .map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D6DFE7',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#465A69]">
                  {isFr ? 'Aucun autocar affecté.' : 'No coaches assigned.'}
                </div>
              )}
            </div>

            <div className="space-y-1.5 pt-1 border-t border-[#EDF2F6] text-xs tabular-nums">
              {fleetBreakdown.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[#465A69] truncate">
                    <span
                      className={`w-2.5 h-2.5 rounded-[2px] shrink-0 ${item.swatchClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <strong className="text-[#172B3A]">{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
