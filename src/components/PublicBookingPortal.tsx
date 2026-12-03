/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RouteTrip, TicketBooking } from '../types/erp';
import { INITIAL_TRIPS } from '../data/mockErpData';
import { Globe, Search, Calendar, MapPin, Bus, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const PublicBookingPortal: React.FC = () => {
  const [origin, setOrigin] = useState('Yaoundé');
  const [destination, setDestination] = useState('Douala');
  const [travelDate, setTravelDate] = useState('2026-12-04');
  const [selectedTrip, setSelectedTrip] = useState<RouteTrip | null>(null);
  const [step, setStep] = useState<'SEARCH' | 'SEAT_SELECT' | 'CONFIRMATION'>('SEARCH');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<TicketBooking | null>(null);

  const filteredTrips = INITIAL_TRIPS.filter(t => 
    t.origin.toLowerCase().includes(origin.toLowerCase()) &&
    t.destination.toLowerCase().includes(destination.toLowerCase())
  );

  const handleBookOnline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip) return;

    const newBooking: TicketBooking = {
      id: `WEB-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: `WEB-${Math.floor(1000 + Math.random() * 9000)}-CM`,
      passengerName,
      passengerPhone,
      tripId: selectedTrip.id,
      routeSummary: `${selectedTrip.origin} -> ${selectedTrip.destination} (${selectedTrip.departureTime})`,
      seatNumber: '14A',
      amountPaid: selectedTrip.priceCFA,
      paymentMethod: 'MOBILE_MONEY',
      status: 'CONFIRMED',
      bookingDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      issuedByBranch: 'Online Web Portal'
    };

    setConfirmedBooking(newBooking);
    setStep('CONFIRMATION');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5" />
            <span>Module M08 • Public Online Booking Portal</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Interurban Express Booking</h1>
          <p className="text-sm text-slate-600">Secure digital ticket reservation across Cameroon's premier interurban transport network.</p>
        </div>

        {step === 'SEARCH' && (
          <div className="space-y-6">
            {/* Search Box */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Departure City</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <select
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="Yaoundé">Yaoundé (Mvan Terminal)</option>
                      <option value="Douala">Douala (Akwa Agency)</option>
                      <option value="Bafoussam">Bafoussam (Main Depot)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination City</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <select
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="Douala">Douala (Akwa Agency)</option>
                      <option value="Yaoundé">Yaoundé (Mvan Terminal)</option>
                      <option value="Bafoussam">Bafoussam (Main Depot)</option>
                      <option value="Garoua">Garoua (North Hub)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Travel Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Available Departures ({filteredTrips.length})</h2>
              {filteredTrips.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                  No direct trips found for this corridor. Try selecting alternative dates or connecting hubs.
                </div>
              ) : (
                filteredTrips.map(trip => (
                  <div key={trip.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition-all">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
                        <Bus className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{trip.routeCode}</span>
                          <span className="text-xs text-emerald-700 font-medium">● VIP Yutong Coach</span>
                        </div>
                        <div className="text-lg font-bold text-slate-900">{trip.origin} → {trip.destination}</div>
                        <div className="text-xs text-slate-500 flex items-center space-x-3">
                          <span>Departure: <b>{trip.departureTime}</b></span>
                          <span>•</span>
                          <span>Arrival: <b>{trip.arrivalTime}</b></span>
                          <span>•</span>
                          <span>Available Seats: <b>{trip.totalSeats - trip.bookedSeats}</b></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                      <div className="text-right">
                        <div className="text-xs text-slate-500">Fare per passenger</div>
                        <div className="text-xl font-bold font-mono text-slate-900">{trip.priceCFA.toLocaleString()} XAF</div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedTrip(trip);
                          setStep('SEAT_SELECT');
                        }}
                        className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold flex items-center space-x-2 shadow-xs"
                      >
                        <span>Select Seat</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {step === 'SEAT_SELECT' && selectedTrip && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Passenger Information & Seat Selection</h2>
                <p className="text-xs text-slate-500">{selectedTrip.origin} → {selectedTrip.destination} | {selectedTrip.departureTime}</p>
              </div>
              <button
                onClick={() => setStep('SEARCH')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                ← Back to Search
              </button>
            </div>

            <form onSubmit={handleBookOnline} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name (as on ID card)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Roger Nlend"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Money Number (MTN / Orange)</label>
                  <input
                    type="text"
                    required
                    placeholder="+237 699 12 34 56"
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Bus Seating Map (VIP 54-Seater Yutong)</h3>
                <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
                  {['1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D'].map(seat => (
                    <button
                      type="button"
                      key={seat}
                      className="p-2 text-xs font-mono font-bold rounded border border-slate-300 bg-white hover:bg-slate-900 hover:text-white transition-colors"
                    >
                      {seat}
                    </button>
                  ))}
                </div>
                <p className="text-center text-[11px] text-slate-500">Selected Seat: <span className="font-mono font-bold text-slate-900">14A</span></p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Total Amount:</span>
                  <div className="text-2xl font-bold font-mono text-slate-900">{selectedTrip.priceCFA.toLocaleString()} XAF</div>
                </div>
                <button
                  type="submit"
                  className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold shadow-xs flex items-center space-x-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirm & Pay via Mobile Money</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'CONFIRMATION' && confirmedBooking && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">Booking Confirmed Successfully!</h2>
              <p className="text-sm text-slate-500">Your electronic ticket has been generated and sent via SMS.</p>
            </div>

            <div className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-xl p-6 text-left space-y-3">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">PNR Reference:</span>
                <span className="font-mono font-bold text-slate-900">{confirmedBooking.pnr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Passenger:</span>
                <span className="font-semibold text-slate-900">{confirmedBooking.passengerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Route & Trip:</span>
                <span className="font-semibold text-slate-900">{confirmedBooking.routeSummary}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Seat Number:</span>
                <span className="font-mono font-bold text-slate-900">{confirmedBooking.seatNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500">Amount Paid:</span>
                <span className="font-mono font-semibold text-emerald-700">{confirmedBooking.amountPaid.toLocaleString()} XAF</span>
              </div>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setStep('SEARCH')}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800"
              >
                Book Another Trip
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
