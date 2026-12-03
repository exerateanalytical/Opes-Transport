/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RouteTrip, TicketBooking, UserProfile } from '../types/erp';
import { INITIAL_TRIPS, INITIAL_BOOKINGS } from '../data/mockErpData';
import { Store, Printer, CheckCircle, AlertCircle, DollarSign, Smartphone, CreditCard, User, Phone, MapPin, Calendar, Clock } from 'lucide-react';

interface CounterPosWorkspaceProps {
  currentUser: UserProfile;
}

export const CounterPosWorkspace: React.FC<CounterPosWorkspaceProps> = ({ currentUser }) => {
  const [trips, setTrips] = useState<RouteTrip[]>(INITIAL_TRIPS);
  const [selectedTrip, setSelectedTrip] = useState<RouteTrip>(INITIAL_TRIPS[0]);
  const [selectedSeat, setSelectedSeat] = useState<string>('05A');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'MOBILE_MONEY' | 'CREDIT_CARD' | 'CASH'>('MOBILE_MONEY');
  const [bookings, setBookings] = useState<TicketBooking[]>(INITIAL_BOOKINGS);
  const [recentTicket, setRecentTicket] = useState<TicketBooking | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const handleIssueTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName || !passengerPhone) {
      alert('Please enter passenger name and phone number.');
      return;
    }

    const newBooking: TicketBooking = {
      id: `BKG-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: `TRP-${Math.floor(1000 + Math.random() * 9000)}-CM`,
      passengerName,
      passengerPhone,
      tripId: selectedTrip.id,
      routeSummary: `${selectedTrip.origin} -> ${selectedTrip.destination} (${selectedTrip.departureTime})`,
      seatNumber: selectedSeat,
      amountPaid: selectedTrip.priceCFA,
      paymentMethod,
      status: 'CONFIRMED',
      bookingDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      issuedByBranch: currentUser.branchName
    };

    setBookings([newBooking, ...bookings]);
    setRecentTicket(newBooking);
    setSuccessMessage(`Ticket successfully issued! PNR: ${newBooking.pnr}`);

    // Update trip booked seats
    setTrips(trips.map(t => t.id === selectedTrip.id ? { ...t, bookedSeats: t.bookedSeats + 1 } : t));

    // Reset form
    setPassengerName('');
    setPassengerPhone('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <Store className="w-4 h-4 text-emerald-600" />
            <span>Module M07 • Counter POS & Ticketing Workbench</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Station Counter POS — {currentUser.branchName}</h1>
          <p className="text-sm text-slate-500">Instant ticket sales, cash drawer drops, baggage tags & passenger boarding verification.</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center space-x-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <div className="text-xs font-bold text-emerald-900">Cash Drawer Status: OPEN</div>
            <div className="text-[11px] text-emerald-700 font-mono">Shift ID: SHIFT-2026-1203-01</div>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold">DISMISS</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Trip Selection & Passenger Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-slate-700" />
              <span>1. Select Interurban Trip & Schedule</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trips.map(trip => (
                <div
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedTrip.id === trip.id
                      ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${selectedTrip.id === trip.id ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
                      {trip.routeCode}
                    </span>
                    <span className="text-xs font-bold font-mono">{trip.priceCFA.toLocaleString()} XAF</span>
                  </div>
                  <div className="mt-2 font-semibold text-sm">
                    {trip.origin} → {trip.destination}
                  </div>
                  <div className="flex items-center space-x-3 mt-2 text-xs opacity-80">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{trip.departureTime}</span>
                    </span>
                    <span>•</span>
                    <span>Seats: {trip.bookedSeats}/{trip.totalSeats}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <User className="w-4 h-4 text-slate-700" />
              <span>2. Passenger Details & Seat Assignment</span>
            </h2>

            <form onSubmit={handleIssueTicket} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Passenger Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Marie-Claire Ngo"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="+237 699 00 00 00"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Selected Seat Number</label>
                  <input
                    type="text"
                    value={selectedSeat}
                    onChange={(e) => setSelectedSeat(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono font-bold"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Bus capacity: {selectedTrip.totalSeats} seats (VIP Yutong)</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('MOBILE_MONEY')}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border flex flex-col items-center justify-center space-y-1 ${
                        paymentMethod === 'MOBILE_MONEY'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>MoMo / OM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CASH')}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border flex flex-col items-center justify-center space-y-1 ${
                        paymentMethod === 'CASH'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <DollarSign className="w-4 h-4" />
                      <span>Cash Drawer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CREDIT_CARD')}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border flex flex-col items-center justify-center space-y-1 ${
                        paymentMethod === 'CREDIT_CARD'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Card / NFC</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <div>
                  <span className="text-xs text-slate-500">Total Payable Fare:</span>
                  <div className="text-xl font-bold font-mono text-slate-900">{selectedTrip.priceCFA.toLocaleString()} XAF</div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold shadow-xs flex items-center space-x-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Issue & Print Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Col: Recent Ticket & Quick Manifest */}
        <div className="space-y-6">
          {recentTicket && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Official Boarding Pass</span>
                <span className="font-mono text-xs font-bold">{recentTicket.pnr}</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Passenger:</span>
                  <span className="font-semibold text-slate-900">{recentTicket.passengerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Route:</span>
                  <span className="font-semibold text-slate-900">{recentTicket.routeSummary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Seat No:</span>
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">{recentTicket.seatNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid:</span>
                  <span className="font-mono font-semibold text-slate-900">{recentTicket.amountPaid.toLocaleString()} XAF</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment:</span>
                  <span className="text-xs font-medium text-slate-700">{recentTicket.paymentMethod}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-center bg-slate-50 p-4 rounded-lg">
                <div className="text-center">
                  <div className="w-24 h-24 bg-slate-900 text-white mx-auto flex items-center justify-center font-mono text-xs rounded">
                    [QR CODE]
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block font-mono">Scan at boarding gate</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Recent Counter Bookings</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {bookings.slice(0, 5).map(b => (
                <div key={b.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="font-mono">{b.pnr}</span>
                    <span className="text-emerald-700">{b.amountPaid.toLocaleString()} XAF</span>
                  </div>
                  <div className="text-xs text-slate-700 font-medium">{b.passengerName}</div>
                  <div className="text-[11px] text-slate-500">{b.routeSummary} • Seat {b.seatNumber}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
