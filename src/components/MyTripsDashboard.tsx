import React, { useEffect, useState } from 'react';
import {
  BedDouble,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  History,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, formatCurrency } from '../data/travelData';
import { TripRecord } from '../types';

export const MyTripsDashboard: React.FC = () => {
  const {
    trips,
    addTrip,
    updateTrip,
    deleteTrip,
    savedItineraries,
    setActiveItinerary,
    deleteItinerary,
    searchHistory,
    clearSearchHistory,
    recentlyViewedStays,
    launchAIPlannerWith,
    setActiveTab,
    currency,
    showToast,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | TripRecord['status']>('all');
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null);
  const [editingTrip, setEditingTrip] = useState<TripRecord | null>(null);
  const [creatingTrip, setCreatingTrip] = useState(false);

  const [newTripTitle, setNewTripTitle] = useState('');
  const [newTripFrom, setNewTripFrom] = useState('Mumbai');
  const [newTripTo, setNewTripTo] = useState('Bali');
  const [newTripStart, setNewTripStart] = useState('2027-01-15');
  const [newTripEnd, setNewTripEnd] = useState('2027-01-20');
  const [newTripBudget, setNewTripBudget] = useState(65000);

  // Live countdown tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const nextUpcoming = trips
    .filter((t) => t.status === 'upcoming')
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

  const countdown = (() => {
    if (!nextUpcoming) return null;
    const diff = Math.max(0, new Date(nextUpcoming.startDate).getTime() - nowMs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    return { days, hours, trip: nextUpcoming };
  })();

  const filteredTrips = trips.filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter));

  const handleToggleMilestone = (tripId: string, idx: number) => {
    const target = trips.find((t) => t.id === tripId);
    if (!target) return;
    const updated = target.timelineMilestones.map((m, i) =>
      i === idx ? { ...m, done: !m.done } : m
    );
    updateTrip(tripId, { timelineMilestones: updated });
    if (selectedTrip?.id === tripId) {
      setSelectedTrip({ ...target, timelineMilestones: updated });
    }
  };

  const handleSaveEditTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrip) return;
    updateTrip(editingTrip.id, editingTrip);
    setEditingTrip(null);
    showToast('Trip details updated!', 'success');
  };

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripTitle.trim() || !newTripTo.trim()) {
      showToast('Please enter a trip title and destination.', 'warning');
      return;
    }
    const matched = DESTINATIONS.find((d) =>
      newTripTo.toLowerCase().includes(d.name.toLowerCase())
    );
    addTrip({
      id: `trip-${Date.now()}`,
      title: newTripTitle.trim(),
      originCity: newTripFrom.trim() || 'Mumbai',
      destination: newTripTo.trim(),
      destinationImage:
        matched?.image ||
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      startDate: newTripStart,
      endDate: newTripEnd,
      travellers: 2,
      status: 'upcoming',
      totalBudgetINR: newTripBudget,
      notes: 'Created from My Trips Dashboard.',
      timelineMilestones: [
        { label: `Depart from ${newTripFrom}`, date: newTripStart, done: false },
        { label: `Explore ${newTripTo}`, date: `${newTripStart} – ${newTripEnd}`, done: false },
        { label: 'Return Journey', date: newTripEnd, done: false },
      ],
    });
    setCreatingTrip(false);
    setNewTripTitle('');
    showToast('New trip added to your dashboard!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header + New Trip CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Personal Travel Command Center</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            My Trips & History
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Track upcoming countdowns, manage ongoing & past journeys, saved AI itineraries, and recently viewed stays.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setCreatingTrip(true)}
            className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-blue-500 text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            <span>New Trip</span>
          </button>
          <button
            onClick={() => setActiveTab('ai-planner')}
            className="px-4 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Plan with AI</span>
          </button>
        </div>
      </div>

      {/* Live Travel Countdown Banner */}
      {countdown && (
        <div className="rounded-3xl p-6 bg-gradient-to-r from-slate-900 via-blue-900 to-blue-600 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold text-sky-300">
              <Clock className="w-3.5 h-3.5" />
              Next Adventure Countdown
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold">{countdown.trip.title}</h2>
            <p className="text-xs text-blue-100">
              {countdown.trip.originCity} → {countdown.trip.destination} • {countdown.trip.startDate} to{' '}
              {countdown.trip.endDate}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-5 py-3 rounded-2xl bg-white/15 backdrop-blur-md text-center border border-white/20">
              <div className="text-2xl sm:text-3xl font-extrabold">{countdown.days}</div>
              <div className="text-[10px] uppercase tracking-wider text-sky-200 font-bold">Days</div>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-white/15 backdrop-blur-md text-center border border-white/20">
              <div className="text-2xl sm:text-3xl font-extrabold">{countdown.hours}</div>
              <div className="text-[10px] uppercase tracking-wider text-sky-200 font-bold">Hours</div>
            </div>
            <button
              onClick={() => setSelectedTrip(countdown.trip)}
              className="px-4 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs hover:bg-sky-100 transition-colors"
            >
              View Timeline
            </button>
          </div>
        </div>
      )}

      {/* Trips Section + Filter Tabs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Your Trips</h2>
          <div className="flex gap-1.5">
            {(['all', 'upcoming', 'ongoing', 'completed'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border transition-all ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)]'
                }`}
              >
                {st} ({st === 'all' ? trips.length : trips.filter((t) => t.status === st).length})
              </button>
            ))}
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="trip-card-static rounded-3xl p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">No {statusFilter} trips found.</p>
            <button
              onClick={() => setCreatingTrip(true)}
              className="px-4 py-2 rounded-xl btn-primary text-xs font-bold"
            >
              Add a Trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip) => (
              <div key={trip.id} className="trip-card rounded-3xl overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative h-40">
                    <img
                      src={trip.destinationImage}
                      alt={trip.destination}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        trip.status === 'upcoming'
                          ? 'bg-blue-600 text-white'
                          : trip.status === 'ongoing'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 text-slate-200'
                      }`}
                    >
                      {trip.status}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="text-base font-extrabold truncate">{trip.title}</h3>
                      <p className="text-[11px] text-blue-100 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {trip.originCity} → {trip.destination}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)] flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                        {trip.startDate} → {trip.endDate}
                      </span>
                      <span className="font-extrabold text-blue-600 dark:text-sky-400">
                        {formatCurrency(trip.totalBudgetINR, currency)}
                      </span>
                    </div>

                    {trip.notes && (
                      <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{trip.notes}</p>
                    )}

                    {/* Mini Timeline Preview */}
                    <div className="pt-2 space-y-1.5">
                      {trip.timelineMilestones.slice(0, 2).map((m, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[11px]">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              m.done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                          <span className="truncate text-[var(--text-secondary)]">{m.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedTrip(trip)}
                    className="flex-1 py-2 rounded-xl bg-[var(--bg-accent-soft)] hover:bg-blue-600 hover:text-white text-blue-700 dark:text-sky-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Timeline</span>
                  </button>
                  <button
                    onClick={() => setEditingTrip({ ...trip })}
                    className="p-2 rounded-xl border border-[var(--border-color)] hover:border-blue-500 text-[var(--text-secondary)]"
                    title="Edit trip"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteTrip(trip.id)}
                    className="p-2 rounded-xl border border-[var(--border-color)] hover:border-rose-400 text-[var(--text-secondary)] hover:text-rose-500"
                    title="Delete trip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Itineraries */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-blue-600 dark:text-sky-400" />
            Saved & Past AI Itineraries
          </h2>
          <button
            onClick={() => setActiveTab('ai-planner')}
            className="text-xs font-bold text-blue-600 dark:text-sky-400 hover:underline"
          >
            + Create New in AI Planner
          </button>
        </div>

        {savedItineraries.length === 0 ? (
          <div className="trip-card-static rounded-3xl p-6 text-center text-xs text-[var(--text-muted)]">
            No saved AI itineraries yet. Generate an itinerary in the AI Planner and click <strong>Save</strong>!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedItineraries.map((it) => (
              <div
                key={it.id}
                className="trip-card-static rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                    {it.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {it.originCity} → {it.destination} • {it.days.length} Days •{' '}
                    {formatCurrency(it.totalEstimatedCostINR, currency)}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setActiveItinerary(it);
                      setActiveTab('ai-planner');
                    }}
                    className="px-3 py-1.5 rounded-xl btn-primary text-xs font-bold"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => deleteItinerary(it.id)}
                    className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-muted)] hover:text-rose-500"
                    title="Delete saved itinerary"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Search History & Recently Viewed Stays */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="trip-card-static rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              Previously Searched Destinations
            </h3>
            {searchHistory.length > 0 && (
              <button
                onClick={clearSearchHistory}
                className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-rose-500"
              >
                Clear
              </button>
            )}
          </div>
          {searchHistory.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4">No recent destination searches yet.</p>
          ) : (
            <div className="space-y-2">
              {searchHistory.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">
                      {s.from} → {s.to}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {s.startDate} to {s.endDate} • {s.travellers} Travellers • {s.searchedAt}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      launchAIPlannerWith({
                        originCity: s.from,
                        destination: s.to.split(',')[0],
                        startDate: s.startDate,
                        endDate: s.endDate,
                        travellers: s.travellers,
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300 text-[11px] font-bold hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    Re-plan
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="trip-card-static rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              Recently Viewed Stays
            </h3>
            <button
              onClick={() => setActiveTab('stays')}
              className="text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline"
            >
              Browse Stays
            </button>
          </div>
          {recentlyViewedStays.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4">
              Click &ldquo;Book Now&rdquo; or &ldquo;All Sites&rdquo; on any stay to see your recently viewed properties here.
            </p>
          ) : (
            <div className="space-y-2">
              {recentlyViewedStays.map((stay) => (
                <div
                  key={stay.id}
                  className="p-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center gap-3"
                >
                  <img
                    src={stay.image}
                    alt={stay.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{stay.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {stay.location} • {stay.type}
                    </div>
                  </div>
                  <div className="text-xs font-extrabold text-blue-600 dark:text-sky-400 shrink-0">
                    {formatCurrency(stay.pricePerNightINR, currency)}/nt
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Trip Timeline Modal */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-sky-400">
                  Trip Timeline
                </span>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{selectedTrip.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedTrip.startDate} → {selectedTrip.endDate} • {selectedTrip.travellers} Travellers
                </p>
              </div>
              <button
                onClick={() => setSelectedTrip(null)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-accent-soft)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {selectedTrip.timelineMilestones.map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => handleToggleMilestone(selectedTrip.id, idx)}
                  className="w-full p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center gap-3 text-left hover:border-blue-500 transition-colors"
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      m.done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                  <div className="flex-1">
                    <div
                      className={`text-xs font-bold ${
                        m.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {m.label}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">{m.date}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Trip Modal */}
      {editingTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEditTrip}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">Edit Trip</h3>
              <button type="button" onClick={() => setEditingTrip(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Trip Title</label>
              <input
                type="text"
                value={editingTrip.title}
                onChange={(e) => setEditingTrip({ ...editingTrip, title: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Status</label>
                <select
                  value={editingTrip.status}
                  onChange={(e) =>
                    setEditingTrip({
                      ...editingTrip,
                      status: e.target.value as TripRecord['status'],
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Budget (INR)</label>
                <input
                  type="number"
                  value={editingTrip.totalBudgetINR}
                  onChange={(e) =>
                    setEditingTrip({ ...editingTrip, totalBudgetINR: Number(e.target.value) || 0 })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Start Date</label>
                <input
                  type="date"
                  value={editingTrip.startDate}
                  onChange={(e) => setEditingTrip({ ...editingTrip, startDate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">End Date</label>
                <input
                  type="date"
                  value={editingTrip.endDate}
                  onChange={(e) => setEditingTrip({ ...editingTrip, endDate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Notes</label>
              <textarea
                rows={2}
                value={editingTrip.notes || ''}
                onChange={(e) => setEditingTrip({ ...editingTrip, notes: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTrip(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl btn-primary text-xs font-bold">
                Save Trip
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Trip Modal */}
      {creatingTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <form
            onSubmit={handleCreateTrip}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">Add New Trip</h3>
              <button type="button" onClick={() => setCreatingTrip(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Trip Title</label>
              <input
                type="text"
                value={newTripTitle}
                onChange={(e) => setNewTripTitle(e.target.value)}
                placeholder="e.g. Spring in Bali"
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">From</label>
                <input
                  type="text"
                  value={newTripFrom}
                  onChange={(e) => setNewTripFrom(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">To</label>
                <input
                  type="text"
                  value={newTripTo}
                  onChange={(e) => setNewTripTo(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Start Date</label>
                <input
                  type="date"
                  value={newTripStart}
                  onChange={(e) => setNewTripStart(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">End Date</label>
                <input
                  type="date"
                  value={newTripEnd}
                  onChange={(e) => setNewTripEnd(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Estimated Budget (INR)</label>
              <input
                type="number"
                value={newTripBudget}
                onChange={(e) => setNewTripBudget(Number(e.target.value) || 0)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreatingTrip(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl btn-primary text-xs font-bold">
                Create Trip
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
