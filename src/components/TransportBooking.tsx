import React, { useState } from 'react';
import {
  Bus,
  Calendar,
  Car,
  ExternalLink,
  Info,
  MapPin,
  PlaneTakeoff,
  ShieldCheck,
  Train,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TransportBooking: React.FC = () => {
  const { showToast } = useApp();

  // Flights State
  const [flightFrom, setFlightFrom] = useState('DEL');
  const [flightTo, setFlightTo] = useState('GOI');
  const [flightDate, setFlightDate] = useState('2026-12-20');
  const [flightReturn, setFlightReturn] = useState('2026-12-24');
  const [flightPax, setFlightPax] = useState(2);
  const [flightCabin, setFlightCabin] = useState('Economy');

  // Trains State
  const [trainFrom, setTrainFrom] = useState('New Delhi (NDLS)');
  const [trainTo, setTrainTo] = useState('Jaipur Jn (JP)');
  const [trainDate, setTrainDate] = useState('2026-12-20');
  const [trainPax, setTrainPax] = useState(2);
  const [trainClass, setTrainClass] = useState('3A - AC 3 Tier');

  // Buses State
  const [busFrom, setBusFrom] = useState('Mumbai');
  const [busTo, setBusTo] = useState('Goa');
  const [busDate, setBusDate] = useState('2026-12-20');
  const [busSeats, setBusSeats] = useState(2);
  const [busType, setBusType] = useState('AC Sleeper / Volvo');

  // Local Transport State
  const [localPickup, setLocalPickup] = useState('Jaipur Junction Railway Station');
  const [localDrop, setLocalDrop] = useState('Amber Fort');
  const [localTime, setLocalTime] = useState('09:00');
  const [localRideType, setLocalRideType] = useState('Sedan / Prime');

  const launchPartner = (platform: string, url: string) => {
    showToast(`Opening official ${platform} search in a new tab...`, 'info');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const flightQuery = encodeURIComponent(`Flights from ${flightFrom} to ${flightTo} on ${flightDate}`);
  const flightPartners = [
    {
      name: 'Skyscanner',
      subtitle: 'Multi-airline route comparison',
      url: `https://www.skyscanner.co.in/transport/flights/${encodeURIComponent(flightFrom.toLowerCase())}/${encodeURIComponent(flightTo.toLowerCase())}/${flightDate.replace(/-/g, '').slice(2)}/`,
    },
    {
      name: 'MakeMyTrip',
      subtitle: 'Domestic & international carriers',
      url: `https://www.makemytrip.com/flights/`,
    },
    {
      name: 'Ixigo',
      subtitle: 'Smart flight search & fare alerts',
      url: `https://www.ixigo.com/flights`,
    },
    {
      name: 'Google Flights',
      subtitle: 'Calendar matrix & official airline links',
      url: `https://www.google.com/travel/flights?q=${flightQuery}`,
    },
  ];

  const trainPartners = [
    {
      name: 'IRCTC',
      subtitle: 'Official Indian Railways booking portal',
      url: `https://www.irctc.co.in/nget/train-search`,
    },
    {
      name: 'Ixigo Trains',
      subtitle: 'Train schedules, PNR & running status',
      url: `https://www.ixigo.com/trains`,
    },
    {
      name: 'ConfirmTkt',
      subtitle: 'Alternate train & seat prediction search',
      url: `https://www.confirmtkt.com/rbooking-d/`,
    },
  ];

  const busPartners = [
    {
      name: 'RedBus',
      subtitle: 'AC Volvo, Sleeper & Primo operators',
      url: `https://www.redbus.in/bus-tickets/${encodeURIComponent(busFrom.toLowerCase().replace(/\s+/g, '-'))}-to-${encodeURIComponent(busTo.toLowerCase().replace(/\s+/g, '-'))}`,
    },
    {
      name: 'MakeMyTrip Bus',
      subtitle: 'Intercity coaches & operator reviews',
      url: `https://www.makemytrip.com/bus-tickets/`,
    },
    {
      name: 'AbhiBus',
      subtitle: 'State RTC & private sleeper buses',
      url: `https://www.abhibus.com/`,
    },
  ];

  const localPartners = [
    {
      name: 'Uber',
      subtitle: 'Go, Premier, XL & Intercity rides',
      url: `https://m.uber.com/looking?pickup=${encodeURIComponent(localPickup)}&dropoff=${encodeURIComponent(localDrop)}`,
    },
    {
      name: 'Ola',
      subtitle: 'Mini, Prime Sedan, Auto & Outstation',
      url: `https://book.olacabs.com/`,
    },
    {
      name: 'Rapido',
      subtitle: 'Quick Bike Taxi, Auto & City Cabs',
      url: `https://www.rapido.bike/`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header + Transparency Notice */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <PlaneTakeoff className="w-3.5 h-3.5" />
            <span>Official Partner Booking Hub</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            Transport Booking
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Configure your route details across Flights, Trains, Buses, and Local Transport, and launch directly into verified booking partners.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center gap-2.5 text-xs text-blue-800 dark:text-sky-200">
          <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
          <span>
            <strong>Transparent Search:</strong> Live fares & seat availability are checked directly on each official partner site—no simulated pricing shown.
          </span>
        </div>
      </div>

      {/* Quick Jump Bar */}
      <div className="flex flex-wrap gap-2">
        {[
          { href: '#transport-flights', label: 'Flights (4 partners)' },
          { href: '#transport-trains', label: 'Trains (3 partners)' },
          { href: '#transport-buses', label: 'Buses (3 partners)' },
          { href: '#transport-local', label: 'Local Transport (3 partners)' },
        ].map((pill) => (
          <a
            key={pill.href}
            href={pill.href}
            className="px-3.5 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-blue-500 text-xs font-bold text-[var(--text-primary)] transition-colors"
          >
            {pill.label}
          </a>
        ))}
      </div>

      {/* SECTION 1: FLIGHTS */}
      <section id="transport-flights" className="trip-card-static rounded-3xl p-6 space-y-5 scroll-mt-20">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
              <PlaneTakeoff className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Flights</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Skyscanner • MakeMyTrip • Ixigo • Google Flights
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> Live fares open on partner site
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Origin (City / IATA)</label>
            <input
              type="text"
              value={flightFrom}
              onChange={(e) => setFlightFrom(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Destination</label>
            <input
              type="text"
              value={flightTo}
              onChange={(e) => setFlightTo(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Departure</label>
            <input
              type="date"
              value={flightDate}
              onChange={(e) => setFlightDate(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Return (Optional)</label>
            <input
              type="date"
              value={flightReturn}
              min={flightDate}
              onChange={(e) => setFlightReturn(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Passengers</label>
            <select
              value={flightPax}
              onChange={(e) => setFlightPax(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Cabin Class</label>
            <select
              value={flightCabin}
              onChange={(e) => setFlightCabin(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              <option>Economy</option>
              <option>Premium Economy</option>
              <option>Business</option>
              <option>First Class</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {flightPartners.map((p) => (
            <button
              key={p.name}
              onClick={() => launchPartner(p.name, p.url)}
              className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 hover:bg-[var(--bg-accent-soft)] flex items-center justify-between text-left transition-all group"
            >
              <div>
                <div className="text-xs font-extrabold text-[var(--text-primary)]">{p.name}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{p.subtitle}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-blue-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 2: TRAINS */}
      <section id="transport-trains" className="trip-card-static rounded-3xl p-6 space-y-5 scroll-mt-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-900 dark:bg-sky-500 text-white flex items-center justify-center">
            <Train className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Trains</h2>
            <p className="text-xs text-[var(--text-muted)]">IRCTC • Ixigo • ConfirmTkt</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">From Station</label>
            <input
              type="text"
              value={trainFrom}
              onChange={(e) => setTrainFrom(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">To Station</label>
            <input
              type="text"
              value={trainTo}
              onChange={(e) => setTrainTo(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Journey Date</label>
            <input
              type="date"
              value={trainDate}
              onChange={(e) => setTrainDate(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Travellers</label>
            <select
              value={trainPax}
              onChange={(e) => setTrainPax(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Class Preference</label>
            <select
              value={trainClass}
              onChange={(e) => setTrainClass(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              <option>CC - Vande Bharat / Chair Car</option>
              <option>EC - Executive Chair Car</option>
              <option>3A - AC 3 Tier</option>
              <option>2A - AC 2 Tier</option>
              <option>1A - First AC</option>
              <option>SL - Sleeper</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {trainPartners.map((p) => (
            <button
              key={p.name}
              onClick={() => launchPartner(p.name, p.url)}
              className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 hover:bg-[var(--bg-accent-soft)] flex items-center justify-between text-left transition-all group"
            >
              <div>
                <div className="text-xs font-extrabold text-[var(--text-primary)]">{p.name}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{p.subtitle}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-blue-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 3: BUSES */}
      <section id="transport-buses" className="trip-card-static rounded-3xl p-6 space-y-5 scroll-mt-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center">
            <Bus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Buses</h2>
            <p className="text-xs text-[var(--text-muted)]">RedBus • MakeMyTrip • AbhiBus</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Boarding City</label>
            <input
              type="text"
              value={busFrom}
              onChange={(e) => setBusFrom(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Drop City</label>
            <input
              type="text"
              value={busTo}
              onChange={(e) => setBusTo(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Travel Date</label>
            <div className="relative mt-1">
              <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={busDate}
                onChange={(e) => setBusDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Seats</label>
            <div className="relative mt-1">
              <Users className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={busSeats}
                onChange={(e) => setBusSeats(Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'Seat' : 'Seats'}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Coach Type</label>
            <select
              value={busType}
              onChange={(e) => setBusType(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              <option>AC Sleeper / Volvo</option>
              <option>AC Seater</option>
              <option>Electric Coach</option>
              <option>Non-AC Budget</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {busPartners.map((p) => (
            <button
              key={p.name}
              onClick={() => launchPartner(p.name, p.url)}
              className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 hover:bg-[var(--bg-accent-soft)] flex items-center justify-between text-left transition-all group"
            >
              <div>
                <div className="text-xs font-extrabold text-[var(--text-primary)]">{p.name}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{p.subtitle}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-blue-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 4: LOCAL TRANSPORT */}
      <section id="transport-local" className="trip-card-static rounded-3xl p-6 space-y-5 scroll-mt-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Local Transport</h2>
            <p className="text-xs text-[var(--text-muted)]">Ola • Uber • Rapido</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Pickup Location</label>
            <div className="relative mt-1">
              <MapPin className="w-3.5 h-3.5 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localPickup}
                onChange={(e) => setLocalPickup(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Drop-off Location</label>
            <div className="relative mt-1">
              <MapPin className="w-3.5 h-3.5 text-sky-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localDrop}
                onChange={(e) => setLocalDrop(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Pickup Time</label>
            <input
              type="time"
              value={localTime}
              onChange={(e) => setLocalTime(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Ride Preference</label>
            <select
              value={localRideType}
              onChange={(e) => setLocalRideType(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              <option>Sedan / Prime</option>
              <option>Mini / Hatchback</option>
              <option>SUV / XL (Group)</option>
              <option>Auto Rickshaw</option>
              <option>Bike Taxi (Solo)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {localPartners.map((p) => (
            <button
              key={p.name}
              onClick={() => launchPartner(p.name, p.url)}
              className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 hover:bg-[var(--bg-accent-soft)] flex items-center justify-between text-left transition-all group"
            >
              <div>
                <div className="text-xs font-extrabold text-[var(--text-primary)]">{p.name}</div>
                <div className="text-[10px] text-[var(--text-muted)]">{p.subtitle}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-blue-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
