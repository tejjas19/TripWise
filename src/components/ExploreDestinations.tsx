import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Compass,
  GitCompare,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  ThermometerSun,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, formatCurrency } from '../data/travelData';
import { Destination, DestinationCategory } from '../types';

const CATEGORIES: ('All' | DestinationCategory)[] = [
  'All',
  'Mountains',
  'Beaches',
  'Adventure',
  'Historical',
  'Romantic',
  'International',
  'Weekend Getaways',
  'Hidden Gems',
];

export const ExploreDestinations: React.FC = () => {
  const {
    launchAIPlannerWith,
    toggleWishlist,
    isInWishlist,
    compareDestinationIds,
    toggleCompareDestination,
    currency,
    setActiveTab,
    setActiveSmartTool,
    reviews,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'All' | DestinationCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [budgetMaxINR, setBudgetMaxINR] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<'rating' | 'budget-low' | 'budget-high'>('rating');
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (selectedCategory !== 'All' && !d.categories.includes(selectedCategory)) return false;
      if (d.estimatedBudgetPerDayINR > budgetMaxINR) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.country.toLowerCase().includes(q) ||
          d.region.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'budget-low') return a.estimatedBudgetPerDayINR - b.estimatedBudgetPerDayINR;
      if (sortBy === 'budget-high') return b.estimatedBudgetPerDayINR - a.estimatedBudgetPerDayINR;
      return b.rating - a.rating;
    });
  }, [selectedCategory, searchQuery, budgetMaxINR, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Curated Global & Regional Discovery</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            Explore Destinations
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Browse mountains, beaches, historical cities, romantic escapes, weekend getaways, and hidden gems.
          </p>
        </div>

        <button
          onClick={() => {
            setActiveSmartTool('compare');
            setActiveTab('smart-tools');
          }}
          className="self-start md:self-auto px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-blue-500 text-xs font-bold text-[var(--text-primary)] flex items-center gap-2"
        >
          <GitCompare className="w-4 h-4 text-blue-600 dark:text-sky-400" />
          <span>Compare ({compareDestinationIds.length}/3)</span>
        </button>
      </div>

      {/* Search, Budget & Sort Controls */}
      <div className="trip-card-static rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destinations, countries, or vibes (e.g. Kyoto, Beaches, Rajasthan)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--text-muted)] whitespace-nowrap">
              Max/day: {formatCurrency(budgetMaxINR, currency)}
            </span>
            <input
              type="range"
              min={2000}
              max={20000}
              step={500}
              value={budgetMaxINR}
              onChange={(e) => setBudgetMaxINR(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
            >
              <option value="rating">Sort: Top Rated</option>
              <option value="budget-low">Sort: Budget (Low to High)</option>
              <option value="budget-high">Sort: Budget (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-blue-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Destination Cards Grid */}
      {filteredDestinations.length === 0 ? (
        <div className="trip-card-static rounded-3xl p-10 text-center space-y-3">
          <p className="text-base font-bold text-[var(--text-primary)]">
            No destinations match your current filters.
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Try increasing the daily budget slider or clearing the category filter.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setBudgetMaxINR(20000);
            }}
            className="px-4 py-2 rounded-xl btn-primary text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest) => {
            const wished = isInWishlist(`${dest.name}, ${dest.country}`);
            const compared = compareDestinationIds.includes(dest.id);

            return (
              <div
                key={dest.id}
                className="trip-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {dest.categories.slice(0, 2).map((c) => (
                        <span
                          key={c}
                          className="px-2.5 py-0.5 rounded-full bg-slate-950/60 backdrop-blur-md text-white text-[10px] font-bold border border-white/15"
                        >
                          {c}
                        </span>
                      ))}
                    </div>

                    <div className="absolute top-3 right-3 flex gap-1.5">
                      <button
                        onClick={() => toggleCompareDestination(dest.id)}
                        title="Add to Destination Compare"
                        className={`p-2 rounded-full backdrop-blur-md border transition-colors ${
                          compared
                            ? 'bg-blue-600 text-white border-blue-400'
                            : 'bg-slate-950/55 text-white border-white/25 hover:bg-blue-600'
                        }`}
                      >
                        <GitCompare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          toggleWishlist({
                            category: 'Destinations',
                            title: `${dest.name}, ${dest.country}`,
                            subtitle: dest.tagline,
                            image: dest.image,
                            meta: `Best: ${dest.bestTime}`,
                            refId: dest.id,
                          })
                        }
                        title="Save to Wishlist"
                        className={`p-2 rounded-full backdrop-blur-md border transition-colors ${
                          wished
                            ? 'bg-rose-500 text-white border-rose-400'
                            : 'bg-slate-950/55 text-white border-white/25 hover:bg-rose-500'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                      <div>
                        <h3 className="text-xl font-extrabold">{dest.name}</h3>
                        <p className="text-xs text-blue-100 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {dest.region}, {dest.country}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {dest.rating}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                      {dest.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="p-2.5 rounded-xl bg-[var(--bg-accent-soft)]">
                        <div className="text-[10px] font-bold uppercase text-[var(--text-muted)] flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                          Best Time
                        </div>
                        <div className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                          {dest.bestTime}
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[var(--bg-accent-soft)]">
                        <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                          Est. Budget / Day
                        </div>
                        <div className="text-xs font-bold text-blue-600 dark:text-sky-400 mt-0.5">
                          {formatCurrency(dest.estimatedBudgetPerDayINR, currency)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 flex gap-2">
                  <button
                    onClick={() => launchAIPlannerWith({ destination: dest.name })}
                    className="flex-1 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Plan with AI</span>
                  </button>
                  <button
                    onClick={() => setSelectedDest(dest)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] hover:border-blue-500 text-xs font-bold text-[var(--text-primary)]"
                  >
                    Overview
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Destination Deep-Dive Modal */}
      {selectedDest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] shadow-2xl">
            <div className="relative h-56 sm:h-64">
              <img
                src={selectedDest.image}
                alt={selectedDest.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <button
                onClick={() => setSelectedDest(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/60 text-white hover:bg-slate-900"
                aria-label="Close destination overview"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white flex items-end justify-between">
                <div>
                  <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                    {selectedDest.region}, {selectedDest.country}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold">{selectedDest.name}</h2>
                </div>
                <div className="text-right">
                  <div className="text-xs text-blue-100">Weather Now</div>
                  <div className="text-lg font-extrabold flex items-center gap-1.5">
                    <ThermometerSun className="w-4 h-4 text-sky-300" />
                    {selectedDest.weather.tempC}°C • {selectedDest.weather.condition}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {selectedDest.description}
              </p>

              {/* Top Attractions */}
              <div>
                <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-3">
                  Must-Visit Attractions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedDest.attractions.map((a) => (
                    <div
                      key={a.name}
                      className="p-3.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--text-primary)]">{a.name}</span>
                        <span className="text-[11px] font-bold text-blue-600 dark:text-sky-400">
                          {a.estimatedCostINR === 0 ? 'Free' : formatCurrency(a.estimatedCostINR, currency)}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {a.category} • {a.duration}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)]">{a.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Restaurants */}
              <div>
                <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-3 flex items-center gap-1.5">
                  <Utensils className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  Recommended Restaurants
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedDest.topRestaurants.map((r) => (
                    <div
                      key={r.name}
                      className="p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] space-y-1"
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)]">{r.name}</div>
                      <div className="text-[10px] text-blue-600 dark:text-sky-400 font-semibold">
                        {r.cuisine}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Try: {r.mustTry}
                      </div>
                      <button
                        onClick={() =>
                          toggleWishlist({
                            category: 'Restaurants',
                            title: r.name,
                            subtitle: `${selectedDest.name} • ${r.mustTry}`,
                            meta: r.priceRange,
                          })
                        }
                        className="text-[10px] font-bold text-rose-500 hover:underline pt-1"
                      >
                        {isInWishlist(r.name) ? '♥ Saved in Wishlist' : '+ Save Restaurant'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety + Reviews Snippet */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[var(--bg-accent-soft)] space-y-2">
                  <div className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                    Safety Highlights (Score {selectedDest.safetyRating}/5)
                  </div>
                  <ul className="space-y-1 text-[11px] text-[var(--text-secondary)] list-disc list-inside">
                    {selectedDest.safetyTips.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-extrabold text-[var(--text-primary)]">
                      Community Reviews
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDest(null);
                        setActiveSmartTool('reviews');
                        setActiveTab('smart-tools');
                      }}
                      className="text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline"
                    >
                      Write Review →
                    </button>
                  </div>
                  {reviews
                    .filter((r) => r.targetId === selectedDest.id)
                    .slice(0, 2)
                    .map((rev) => (
                      <div key={rev.id} className="text-[11px] space-y-0.5">
                        <div className="font-bold text-[var(--text-primary)]">
                          {rev.author} • {'★'.repeat(rev.rating)}
                        </div>
                        <p className="text-[var(--text-secondary)]">&ldquo;{rev.comment}&rdquo;</p>
                      </div>
                    ))}
                  {reviews.filter((r) => r.targetId === selectedDest.id).length === 0 && (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Rated {selectedDest.rating}/5 across {selectedDest.reviewCount} verified travellers.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[var(--border-color)]">
                <button
                  onClick={() => {
                    setSelectedDest(null);
                    setActiveTab('stays');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-xs font-bold"
                >
                  Browse Stays
                </button>
                <button
                  onClick={() => {
                    const name = selectedDest.name;
                    setSelectedDest(null);
                    launchAIPlannerWith({ destination: name });
                  }}
                  className="px-5 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate {selectedDest.name} AI Itinerary</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
