import React, { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  ExternalLink,
  Heart,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, STAYS, formatCurrency } from '../data/travelData';
import { Stay, StayType } from '../types';

const STAY_TYPES: ('All' | StayType)[] = [
  'All',
  'Hotel',
  'Resort',
  'Hostel',
  'Villa',
  'Homestay',
  'Apartment',
];

const AMENITY_FILTERS = [
  'All',
  'Free Wi-Fi',
  'Breakfast Included',
  'Outdoor Pool',
  'Spa',
  'Mountain View',
  'Beachfront',
  'Kitchen',
];

function buildBookingLinks(stay: Stay, checkIn: string, checkOut: string, guests: number) {
  const q = encodeURIComponent(`${stay.name} ${stay.destinationName}`);
  const city = encodeURIComponent(stay.destinationName.split(',')[0]);
  return [
    {
      name: 'MakeMyTrip',
      badge: 'Popular in India',
      url: `https://www.makemytrip.com/hotels/hotel-listing/?checkin=${checkIn}&checkout=${checkOut}&city=${city}&searchText=${q}`,
    },
    {
      name: 'Booking.com',
      badge: 'Global Stays',
      url: `https://www.booking.com/searchresults.html?ss=${q}&checkin=${checkIn}&checkout=${checkOut}&group_adults=${guests}`,
    },
    {
      name: 'Airbnb',
      badge: 'Villas & Homestays',
      url: `https://www.airbnb.com/s/${city}/homes?checkin=${checkIn}&checkout=${checkOut}&adults=${guests}`,
    },
    {
      name: 'Agoda',
      badge: 'Asia & Resorts',
      url: `https://www.agoda.com/search?text=${q}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${guests}`,
    },
    {
      name: 'Goibibo',
      badge: 'Instant Stays',
      url: `https://www.goibibo.com/hotels/find-hotels-in-${city}/?q=${q}`,
    },
    {
      name: 'Ixigo',
      badge: 'Smart Compare',
      url: `https://www.ixigo.com/hotels/search?q=${q}`,
    },
  ];
}

export const StayBooking: React.FC = () => {
  const {
    currency,
    toggleWishlist,
    isInWishlist,
    recordViewedStay,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestFilter, setSelectedDestFilter] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<'All' | StayType>('All');
  const [maxPriceINR, setMaxPriceINR] = useState<number>(20000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedAmenity, setSelectedAmenity] = useState('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-low' | 'price-high' | 'rating'>('recommended');
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    setIsFiltering(true);
    const t = setTimeout(() => setIsFiltering(false), 180);
    return () => clearTimeout(t);
  }, [selectedType, selectedDestFilter]);

  const [checkIn, setCheckIn] = useState('2026-12-20');
  const [checkOut, setCheckOut] = useState('2026-12-23');
  const [guests, setGuests] = useState(2);

  const [bookingStay, setBookingStay] = useState<Stay | null>(null);

  const filteredStays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STAYS.filter((s) => {
      if (selectedDestFilter !== 'All' && s.destinationId !== selectedDestFilter) return false;
      if (selectedType !== 'All' && s.type !== selectedType) return false;
      if (s.pricePerNightINR > maxPriceINR) return false;
      if (minRating > 0 && s.rating < minRating) return false;
      if (
        selectedAmenity !== 'All' &&
        !s.amenities.some((a) => a.toLowerCase().includes(selectedAmenity.toLowerCase()))
      ) {
        return false;
      }
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.destinationName.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.type.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.pricePerNightINR - b.pricePerNightINR;
      if (sortBy === 'price-high') return b.pricePerNightINR - a.pricePerNightINR;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    });
  }, [searchQuery, selectedType, maxPriceINR, minRating, selectedAmenity, sortBy]);

  const openBookModal = (stay: Stay) => {
    recordViewedStay(stay);
    setBookingStay(stay);
  };

  const handlePlatformRedirect = (platformName: string, url: string) => {
    showToast(`Redirecting to ${platformName}...`, 'info');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
          <BedDouble className="w-3.5 h-3.5" />
          <span>Hotels, Resorts, Hostels, Villas, Homestays & Apartments</span>
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Stay Booking & Discovery
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
          Filter curated accommodations by type, rating, amenities, and budget, then book directly on MakeMyTrip, Airbnb, Booking.com, Agoda, Goibibo, or Ixigo.
        </p>
      </div>

      {/* Stay Dates + Filters Panel */}
      <div className="trip-card-static rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stay name, city, or property type..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              aria-label="Check-in Date"
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
            />
          </div>

          <div>
            <input
              type="date"
              value={checkOut}
              min={checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              aria-label="Check-out Date"
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
            />
          </div>

          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
          >
            {[1, 2, 3, 4, 5, 6].map((g) => (
              <option key={g} value={g}>
                {g} {g === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        {/* Property Type Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-[var(--text-muted)] whitespace-nowrap">Property:</span>
          {STAY_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                selectedType === type
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-blue-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Price, Destination, Rating, Amenity & Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          <div className="flex flex-col justify-center">
            <div className="flex justify-between text-[11px] font-bold text-[var(--text-muted)] mb-1">
              <span>Max Nightly Rate</span>
              <span className="text-blue-600 dark:text-sky-400">{formatCurrency(maxPriceINR, currency)}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={20000}
              step={500}
              value={maxPriceINR}
              onChange={(e) => setMaxPriceINR(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <select
            value={selectedDestFilter}
            onChange={(e) => setSelectedDestFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="All">Destination: All Cities</option>
            {DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {d.country}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value={0}>Rating: All Ratings</option>
            <option value={4.5}>Rating: 4.5★ & above</option>
            <option value={4.8}>Rating: 4.8★ & above</option>
          </select>

          <select
            value={selectedAmenity}
            onChange={(e) => setSelectedAmenity(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
          >
            {AMENITY_FILTERS.map((a) => (
              <option key={a} value={a}>
                Amenity: {a}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Rating: Highest First</option>
          </select>
        </div>
      </div>

      {/* Stays Grid */}
      {isFiltering ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((k) => (
            <div key={k} className="trip-card-static rounded-3xl overflow-hidden animate-pulse">
              <div className="h-52 bg-slate-200 dark:bg-slate-800" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredStays.length === 0 ? (
        <div className="trip-card-static rounded-3xl p-10 text-center space-y-3">
          <p className="text-base font-bold text-[var(--text-primary)]">No stays match these filters.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedDestFilter('All');
              setSelectedType('All');
              setMaxPriceINR(20000);
              setMinRating(0);
              setSelectedAmenity('All');
            }}
            className="px-4 py-2 rounded-xl btn-primary text-xs font-bold"
          >
            Reset Stay Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStays.map((stay) => {
            const wished = isInWishlist(stay.name);
            const links = buildBookingLinks(stay, checkIn, checkOut, guests);
            const primaryPartner =
              stay.type === 'Villa' || stay.type === 'Homestay' || stay.type === 'Apartment'
                ? links[2]
                : links[0];

            return (
              <div
                key={stay.id}
                className="trip-card rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={stay.image}
                      alt={stay.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                        {stay.type}
                      </span>
                      {stay.highlightBadge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/65 backdrop-blur-md text-sky-300 text-[10px] font-bold">
                          {stay.highlightBadge}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() =>
                        toggleWishlist({
                          category: 'Hotels',
                          title: stay.name,
                          subtitle: `${stay.location} • ${stay.type}`,
                          image: stay.image,
                          meta: `${formatCurrency(stay.pricePerNightINR, currency)} / night`,
                          refId: stay.id,
                        })
                      }
                      aria-label={`Save ${stay.name} to wishlist`}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-colors ${
                        wished
                          ? 'bg-rose-500 text-white border-rose-400'
                          : 'bg-slate-950/55 text-white border-white/25 hover:bg-rose-500'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-current' : ''}`} />
                    </button>

                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                      <div className="min-w-0 pr-2">
                        <h3 className="text-base font-extrabold truncate">{stay.name}</h3>
                        <p className="text-[11px] text-blue-100 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {stay.location}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {stay.rating}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {stay.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {stay.amenities.slice(0, 4).map((am) => (
                        <span
                          key={am}
                          className="px-2 py-0.5 rounded-md bg-[var(--bg-accent-soft)] text-[10px] font-semibold text-blue-700 dark:text-sky-300"
                        >
                          {am}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[var(--border-color)] flex items-baseline justify-between">
                      <div>
                        <span className="text-lg font-extrabold text-[var(--text-primary)]">
                          {formatCurrency(stay.pricePerNightINR, currency)}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]"> / night</span>
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {stay.reviewCount} reviews
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        recordViewedStay(stay);
                        handlePlatformRedirect(primaryPartner.name, primaryPartner.url);
                      }}
                      className="flex-1 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <span>Book Now ({primaryPartner.name})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => openBookModal(stay)}
                      className="px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] hover:border-blue-500 text-xs font-bold text-[var(--text-primary)]"
                    >
                      All Sites
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Multi-Platform Booking Redirect Modal */}
      {bookingStay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-sky-400">
                  Choose Booking Partner
                </span>
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{bookingStay.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {bookingStay.location} • {checkIn} to {checkOut} • {guests} Guests
                </p>
              </div>
              <button
                onClick={() => setBookingStay(null)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-accent-soft)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {buildBookingLinks(bookingStay, checkIn, checkOut, guests).map((partner) => (
                <button
                  key={partner.name}
                  onClick={() => handlePlatformRedirect(partner.name, partner.url)}
                  className="p-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 hover:bg-[var(--bg-accent-soft)] text-left flex items-center justify-between transition-all group"
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--text-primary)]">{partner.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{partner.badge}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-blue-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
