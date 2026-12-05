import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowLeftRight,
  CheckCircle2,
  CloudSun,
  Compass,
  DollarSign,
  FileCheck2,
  GitCompare,
  Luggage,
  MapPin,
  PhoneCall,
  Plus,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENCY_RATES_FROM_INR, DESTINATIONS, STAYS, formatCurrency } from '../data/travelData';
import { CurrencyCode, Destination, PackingItem, SmartToolTab } from '../types';

const TOOL_TABS: { id: SmartToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'budget', label: 'Budget Planner', icon: Wallet },
  { id: 'map', label: 'Interactive Map', icon: MapPin },
  { id: 'weather', label: 'Weather Preview', icon: CloudSun },
  { id: 'packing', label: 'AI Packing', icon: Luggage },
  { id: 'documents', label: 'Docs & Tickets', icon: FileCheck2 },
  { id: 'compare', label: 'Compare', icon: GitCompare },
  { id: 'currency', label: 'Currency', icon: DollarSign },
  { id: 'safety', label: 'Safety & SOS', icon: ShieldAlert },
  { id: 'reviews', label: 'Reviews', icon: Star },
];

const SMART_CITY_OPTIONS: { name: string; country: string; region: string; coordinates: [number, number] }[] = [
  { name: 'Mumbai', country: 'India', region: 'Maharashtra', coordinates: [19.076, 72.8777] },
  { name: 'Delhi', country: 'India', region: 'Delhi NCR', coordinates: [28.6139, 77.209] },
  { name: 'Bengaluru', country: 'India', region: 'Karnataka', coordinates: [12.9716, 77.5946] },
  { name: 'Chennai', country: 'India', region: 'Tamil Nadu', coordinates: [13.0827, 80.2707] },
  { name: 'Hyderabad', country: 'India', region: 'Telangana', coordinates: [17.385, 78.4867] },
  { name: 'Kolkata', country: 'India', region: 'West Bengal', coordinates: [22.5726, 88.3639] },
  { name: 'Pune', country: 'India', region: 'Maharashtra', coordinates: [18.5204, 73.8567] },
  { name: 'Ahmedabad', country: 'India', region: 'Gujarat', coordinates: [23.0225, 72.5714] },
  { name: 'Surat', country: 'India', region: 'Gujarat', coordinates: [21.1702, 72.8311] },
  { name: 'Lucknow', country: 'India', region: 'Uttar Pradesh', coordinates: [26.8467, 80.9462] },
  { name: 'Agra', country: 'India', region: 'Uttar Pradesh', coordinates: [27.1767, 78.0081] },
  { name: 'Varanasi', country: 'India', region: 'Uttar Pradesh', coordinates: [25.3176, 82.9739] },
  { name: 'Amritsar', country: 'India', region: 'Punjab', coordinates: [31.634, 74.8723] },
  { name: 'Chandigarh', country: 'India', region: 'Chandigarh', coordinates: [30.7333, 76.7794] },
  { name: 'Jaipur', country: 'India', region: 'Rajasthan', coordinates: [26.9124, 75.7873] },
  { name: 'Udaipur', country: 'India', region: 'Rajasthan', coordinates: [24.5854, 73.7125] },
  { name: 'Jodhpur', country: 'India', region: 'Rajasthan', coordinates: [26.2389, 73.0243] },
  { name: 'Shimla', country: 'India', region: 'Himachal Pradesh', coordinates: [31.1048, 77.1734] },
  { name: 'Manali', country: 'India', region: 'Himachal Pradesh', coordinates: [32.2396, 77.1887] },
  { name: 'Darjeeling', country: 'India', region: 'West Bengal', coordinates: [27.041, 88.2663] },
  { name: 'Gangtok', country: 'India', region: 'Sikkim', coordinates: [27.3389, 88.6065] },
  { name: 'Kochi', country: 'India', region: 'Kerala', coordinates: [9.9312, 76.2673] },
  { name: 'Munnar', country: 'India', region: 'Kerala', coordinates: [10.0889, 77.0595] },
  { name: 'Alleppey', country: 'India', region: 'Kerala', coordinates: [9.4981, 76.3388] },
  { name: 'Ooty', country: 'India', region: 'Tamil Nadu', coordinates: [11.4102, 76.695] },
  { name: 'Mysuru', country: 'India', region: 'Karnataka', coordinates: [12.2958, 76.6394] },
  { name: 'Goa', country: 'India', region: 'Goa', coordinates: [15.2993, 74.124] },
  { name: 'Rishikesh', country: 'India', region: 'Uttarakhand', coordinates: [30.0869, 78.2676] },
  { name: 'Bali', country: 'Indonesia', region: 'Bali', coordinates: [-8.4095, 115.1889] },
  { name: 'Dubai', country: 'UAE', region: 'Dubai', coordinates: [25.2048, 55.2708] },
  { name: 'Singapore', country: 'Singapore', region: 'Singapore', coordinates: [1.3521, 103.8198] },
  { name: 'Bangkok', country: 'Thailand', region: 'Bangkok', coordinates: [13.7563, 100.5018] },
  { name: 'Tokyo', country: 'Japan', region: 'Tokyo', coordinates: [35.6762, 139.6503] },
  { name: 'Kyoto', country: 'Japan', region: 'Kyoto', coordinates: [35.0116, 135.7681] },
  { name: 'Paris', country: 'France', region: 'Ile-de-France', coordinates: [48.8566, 2.3522] },
  { name: 'London', country: 'United Kingdom', region: 'England', coordinates: [51.5074, -0.1278] },
];

const getCityId = (cityName: string) =>
  `city-${cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const createCityDestination = (option: (typeof SMART_CITY_OPTIONS)[number]): Destination => ({
  id: `city-${option.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  name: option.name,
  country: option.country,
  region: option.region,
  categories: [],
  image: '',
  tagline: `Explore ${option.name}`,
  description: `Smart travel tools and trip planning for ${option.name}.`,
  bestTime: 'October to March',
  estimatedBudgetPerDayINR: 6500,
  idealDays: 4,
  rating: 4.5,
  reviewCount: 0,
  coordinates: option.coordinates,
  highlights: [],
  topRestaurants: [],
  attractions: [],
  weather: {
    tempC: 24,
    condition: 'Partly Cloudy',
    humidity: 60,
    windKmh: 10,
    forecast: [
      { day: 'Today', highC: 28, lowC: 20, condition: 'Partly cloudy' },
      { day: 'Tomorrow', highC: 29, lowC: 21, condition: 'Sunny' },
      { day: 'Day 3', highC: 27, lowC: 19, condition: 'Clear' },
      { day: 'Day 4', highC: 28, lowC: 20, condition: 'Sunny' },
    ],
    packingAdvice: 'Pack breathable clothing and keep a light rain layer handy.',
  },
  safetyRating: 4,
  safetyTips: ['Keep emergency contacts handy.', 'Use trusted transport and avoid isolated areas late at night.'],
  emergencyContacts: [
    { label: 'Police', number: '112' },
    { label: 'Ambulance', number: '108' },
  ],
  tags: ['Popular'],
});

export const SmartFeaturesHub: React.FC = () => {
  const {
    activeSmartTool,
    setActiveSmartTool,
    currency,
    packingItems,
    setPackingItems,
    documentItems,
    setDocumentItems,
    compareDestinationIds,
    toggleCompareDestination,
    reviews,
    addReview,
    activeItinerary,
    user,
    showToast,
  } = useApp();

  // Shared destination selector for Map / Weather / Safety / AI Packing
  const [selectedDestId, setSelectedDestId] = useState(DESTINATIONS[0].id);
  const selectedDest = useMemo(() => {
    const savedDestination = DESTINATIONS.find((d) => d.id === selectedDestId);
    if (savedDestination) return savedDestination;
    const cityOption = SMART_CITY_OPTIONS.find((city) => getCityId(city.name) === selectedDestId);
    return cityOption ? createCityDestination(cityOption) : DESTINATIONS[0];
  }, [selectedDestId]);

  // 1. Budget Planner State
  const [budgetTravellers, setBudgetTravellers] = useState(2);
  const [budgetDays, setBudgetDays] = useState(4);
  const [expenses, setExpenses] = useState({
    stays: 18000,
    transport: 12000,
    food: 8000,
    activities: 6000,
    shopping: 4000,
    contingency: 3000,
  });

  const totalExpenseINR = Object.values(expenses).reduce((a, b) => a + b, 0);
  const expenseMeta = [
    { key: 'stays' as const, label: 'Stays & Hotels', color: '#2563EB' },
    { key: 'transport' as const, label: 'Flights / Transit', color: '#6366F1' },
    { key: 'food' as const, label: 'Food & Dining', color: '#60A5FA' },
    { key: 'activities' as const, label: 'Activities & Entry', color: '#38BDF8' },
    { key: 'shopping' as const, label: 'Shopping & Gifts', color: '#8B5CF6' },
    { key: 'contingency' as const, label: 'Emergency Buffer', color: '#94A3B8' },
  ];

  // 2. Interactive Leaflet Map
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [showAttractionsLayer, setShowAttractionsLayer] = useState(true);
  const [showStaysLayer, setShowStaysLayer] = useState(true);
  const [showRouteLine, setShowRouteLine] = useState(true);

  useEffect(() => {
    if (activeSmartTool !== 'map' || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current).setView(selectedDest.coordinates, 12);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const routeCoords: L.LatLngExpression[] = [selectedDest.coordinates];

    // Destination center pin
    L.circleMarker(selectedDest.coordinates, {
      radius: 9,
      color: '#1E3A8A',
      fillColor: '#2563EB',
      fillOpacity: 0.95,
      weight: 2,
    })
      .addTo(map)
      .bindPopup(`<strong>${selectedDest.name}</strong><br/>Destination Hub`);

    if (showAttractionsLayer) {
      selectedDest.attractions.forEach((attr) => {
        routeCoords.push(attr.coordinates);
        L.circleMarker(attr.coordinates, {
          radius: 7,
          color: '#0284C7',
          fillColor: '#60A5FA',
          fillOpacity: 0.9,
          weight: 2,
        })
          .addTo(map)
          .bindPopup(`<strong>${attr.name}</strong><br/>${attr.category} • ${attr.duration}`);
      });
    }

    if (showStaysLayer) {
      STAYS.filter((s) => s.destinationId === selectedDest.id).forEach((stay) => {
        L.circleMarker(stay.coordinates, {
          radius: 7,
          color: '#0F172A',
          fillColor: '#10B981',
          fillOpacity: 0.9,
          weight: 2,
        })
          .addTo(map)
          .bindPopup(`<strong>${stay.name}</strong><br/>${stay.type} • ${stay.location}`);
      });
    }

    if (showRouteLine && routeCoords.length > 1) {
      L.polyline(routeCoords, {
        color: '#2563EB',
        weight: 3,
        dashArray: '6, 6',
      }).addTo(map);
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [activeSmartTool, selectedDest, showAttractionsLayer, showStaysLayer, showRouteLine]);

  // 4. Packing & 5. Docs state
  const [newPackingText, setNewPackingText] = useState('');
  const [newPackingCat, setNewPackingCat] = useState<'Clothing' | 'Toiletries' | 'Electronics' | 'Health & Safety' | 'Gear'>('Clothing');
  const [newDocText, setNewDocText] = useState('');
  const [packingTripDays, setPackingTripDays] = useState(activeItinerary?.days.length || 4);
  const [packingTravellers, setPackingTravellers] = useState(activeItinerary?.travellers || 2);

  useEffect(() => {
    if (!activeItinerary) return;
    setPackingTripDays(activeItinerary.days.length);
    setPackingTravellers(activeItinerary.travellers);
  }, [activeItinerary]);

  const handleGenerateAIPacking = () => {
    const itineraryStyle = activeItinerary?.travelStyle || user.travelStyle;
    const interests = activeItinerary?.interests.join(' ').toLowerCase();
    const transportMode = (activeItinerary?.transportMode || '').toLowerCase();
    const categories = selectedDest.categories.join(' ').toLowerCase();
    const startMonth = activeItinerary?.startDate
      ? new Date(`${activeItinerary.startDate}T00:00:00`).getMonth() + 1
      : new Date().getMonth() + 1;
    const isWinterTrip =
      selectedDest.weather.tempC <= 15 ||
      ([11, 12, 1, 2, 3].includes(startMonth) &&
        (categories.includes('mountain') || /\b(manali|shimla|kasol|sissu|jibhi|tirthan|ladakh|kashmir|sikkim|darjeeling)\b/i.test(selectedDest.name)));
    const isHotTrip = selectedDest.weather.tempC >= 28 && !isWinterTrip;
    const suggestionText = (name: string, category: PackingItem['category']): PackingItem => ({
      id: `ai-pack-${Date.now()}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}`,
      name,
      category,
      packed: false,
      aiRecommended: true,
    });
    const destSpecific: PackingItem[] = [];

    if (isWinterTrip) {
      destSpecific.push(suggestionText(
        `${packingTripDays}-day winter outfit set with thermal layers for ${packingTravellers} traveller${packingTravellers > 1 ? 's' : ''}`,
        'Clothing'
      ));
      destSpecific.push(suggestionText(`Thermal base layer, fleece & insulated waterproof jacket for ${selectedDest.name}`, 'Clothing'));
      destSpecific.push(suggestionText('Woollen cap, gloves, warm socks & neck warmer', 'Clothing'));
      destSpecific.push(suggestionText('Waterproof boots with good grip for snow or wet ground', 'Gear'));
    } else {
      destSpecific.push(suggestionText(
        `${packingTripDays}-day outfit set (${Math.max(2, packingTripDays)} looks for ${packingTravellers} traveller${packingTravellers > 1 ? 's' : ''})`,
        'Clothing'
      ));
    }

    if (isHotTrip) {
      destSpecific.push(suggestionText('Cooling towel, reusable insulated bottle & heat-relief balm', 'Health & Safety'));
      destSpecific.push(suggestionText('UV sunglasses & lightweight breathable linen clothing', 'Clothing'));
    } else if (!isWinterTrip) {
      destSpecific.push(suggestionText(`Breathable layer & UV protection for ${selectedDest.name}`, 'Clothing'));
    }

    if (!isWinterTrip && (categories.includes('beach') || interests?.includes('beach'))) {
      destSpecific.push(suggestionText('Quick-dry beachwear, towel & waterproof phone pouch', 'Gear'));
      destSpecific.push(suggestionText('Water-resistant SPF 50+ sunscreen & after-sun lotion', 'Toiletries'));
    }
    if (categories.includes('mountain') || categories.includes('adventure') || interests?.includes('adventure') || interests?.includes('outdoors')) {
      destSpecific.push(suggestionText('Trekking shoes, dry bag & compact headlamp', 'Gear'));
      destSpecific.push(suggestionText('Basic first-aid kit, blister pads & electrolyte sachets', 'Health & Safety'));
    }
    if (categories.includes('international') || selectedDest.country !== 'India') {
      destSpecific.push(suggestionText('Passport, visa copies & travel insurance documents', 'Health & Safety'));
      destSpecific.push(suggestionText('Universal adapter, local SIM/eSIM & currency pouch', 'Electronics'));
    }
    if (itineraryStyle.includes('Backpacker') || user.travelStyle.includes('Budget')) {
      destSpecific.push(suggestionText('Laundry strips, reusable water bottle & luggage lock', 'Gear'));
    }
    if (itineraryStyle.includes('Luxury') || itineraryStyle.includes('Romantic') || itineraryStyle.includes('Comfort')) {
      destSpecific.push(suggestionText('Smart evening outfit & compact formal footwear', 'Clothing'));
    }
    if (transportMode.includes('flight')) {
      destSpecific.push(suggestionText('Travel pillow, empty water bottle & in-flight essentials pouch', 'Gear'));
    } else if (transportMode.includes('train') || transportMode.includes('road') || transportMode.includes('bus')) {
      destSpecific.push(suggestionText('Offline maps, seat snacks & small day bag', 'Gear'));
    }
    if (packingTripDays >= 5) {
      destSpecific.push(suggestionText('Compact laundry kit & extra undergarments', 'Toiletries'));
    }
    destSpecific.push(suggestionText('Daily medication, prescriptions & basic ORS/tablet kit', 'Health & Safety'));
    destSpecific.push(suggestionText('20,000mAh power bank, charging cables & power adapter', 'Electronics'));

    const existingNames = packingItems
      .filter((item) => !item.aiRecommended)
      .map((item) => item.name.toLowerCase());
    const added = destSpecific.filter(
      (item) => !existingNames.some((name) => name.includes(item.name.toLowerCase().slice(0, 18)) ||
        item.name.toLowerCase().includes(name.slice(0, 18)))
    );

    if (added.length === 0) {
      showToast(`AI packing items for ${selectedDest.name} are already in your list!`, 'info');
      return;
    }
    setPackingItems((prev) => [
      ...added,
      ...prev.filter((item) => !item.aiRecommended),
    ]);
    showToast(`Created ${added.length} personalised picks for ${packingTripDays} days & ${packingTravellers} traveller${packingTravellers > 1 ? 's' : ''}!`, 'success');
  };

  // 7. Currency Converter State
  const [convAmount, setConvAmount] = useState(10000);
  const [fromCurr, setFromCurr] = useState<CurrencyCode>('INR');
  const [toCurr, setToCurr] = useState<CurrencyCode>('USD');

  const convertedValue = useMemo(() => {
    const inINR = convAmount / CURRENCY_RATES_FROM_INR[fromCurr].rate;
    return inINR * CURRENCY_RATES_FROM_INR[toCurr].rate;
  }, [convAmount, fromCurr, toCurr]);

  // 9. Reviews State
  const [revTargetId, setRevTargetId] = useState(DESTINATIONS[0].id);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTitle.trim() || !revComment.trim()) {
      showToast('Please enter both a review headline and your thoughts.', 'warning');
      return;
    }
    const savedDestination = DESTINATIONS.find((d) => d.id === revTargetId);
    const cityOption = SMART_CITY_OPTIONS.find((city) => getCityId(city.name) === revTargetId);
    const dest = savedDestination || (cityOption ? createCityDestination(cityOption) : DESTINATIONS[0]);
    addReview({
      targetId: dest.id,
      targetName: dest.name,
      targetType: 'Destination',
      author: user.name,
      avatar: user.name.slice(0, 2).toUpperCase(),
      rating: revRating,
      title: revTitle.trim(),
      comment: revComment.trim(),
    });
    setRevTitle('');
    setRevComment('');
  };

  const packedCount = packingItems.filter((p) => p.packed).length;
  const packingProgress = packingItems.length ? Math.round((packedCount / packingItems.length) * 100) : 0;
  const docDoneCount = documentItems.filter((d) => d.checked).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>TripWise Intelligence Suite</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            Smart Travel Tools
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Budget planner, interactive route maps, weather forecasts, AI packing & document checklists, comparison, currency & safety.
          </p>
        </div>

        {/* Active Destination Context */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[var(--text-muted)]">Focus City:</span>
          <select
            value={selectedDestId}
            onChange={(e) => setSelectedDestId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-primary)]"
          >
            <optgroup label="Saved destinations">
              {DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}, {d.country}
                </option>
              ))}
            </optgroup>
            <optgroup label="More popular cities">
              {SMART_CITY_OPTIONS.map((city) => {
                const id = getCityId(city.name);
                return (
                  <option key={id} value={id}>
                    {city.name}, {city.country}
                  </option>
                );
              })}
            </optgroup>
          </select>
        </div>
      </div>

      {/* Tool Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {TOOL_TABS.map((t) => {
          const Icon = t.icon;
          const active = activeSmartTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveSmartTool(t.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border flex items-center gap-1.5 transition-all ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/25'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-blue-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. SMART BUDGET PLANNER */}
      {activeSmartTool === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 trip-card-static rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  Interactive Expense Breakdown
                </h2>
                {activeItinerary && (
                  <button
                    onClick={() => {
                      const nights = Math.max(1, activeItinerary.days.length - 1);
                      const stays = activeItinerary.hotelSuggestion.estimatedPerNightINR * nights;
                      const transport = activeItinerary.transportRecommendation.estimatedRoundTripINR;
                      const slotSum = activeItinerary.days.reduce((s, d) => s + d.dailyBudgetINR, 0);
                      setBudgetDays(activeItinerary.days.length);
                      setBudgetTravellers(activeItinerary.travellers);
                      setExpenses({
                        stays,
                        transport,
                        food: Math.round(slotSum * 0.45),
                        activities: Math.round(slotSum * 0.45),
                        shopping: Math.round(slotSum * 0.1),
                        contingency: Math.round((stays + transport + slotSum) * 0.08),
                      });
                      showToast(`Synced budget from "${activeItinerary.title}"!`, 'success');
                    }}
                    className="px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300 text-[11px] font-bold hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    Sync Active AI Plan
                  </button>
                )}
              </div>
              <div className="flex gap-2 text-xs">
                <label className="flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                  Days:
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={budgetDays}
                    onChange={(e) => setBudgetDays(Math.max(1, Number(e.target.value) || 1))}
                    className="w-14 px-2 py-1 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] font-bold"
                  />
                </label>
                <label className="flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                  People:
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={budgetTravellers}
                    onChange={(e) => setBudgetTravellers(Math.max(1, Number(e.target.value) || 1))}
                    className="w-14 px-2 py-1 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] font-bold"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              {expenseMeta.map((item) => {
                const val = expenses[item.key];
                const pct = totalExpenseINR ? Math.round((val / totalExpenseINR) * 100) : 0;
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.label} ({pct}%)
                      </span>
                      <span className="font-extrabold text-blue-600 dark:text-sky-400">
                        {formatCurrency(val, currency)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100000}
                      step={500}
                      value={val}
                      onChange={(e) =>
                        setExpenses({ ...expenses, [item.key]: Number(e.target.value) })
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 trip-card-static rounded-3xl p-6 space-y-5">
            <h3 className="text-base font-extrabold text-[var(--text-primary)]">Budget Summary</h3>

            {/* SVG Donut Visual */}
            <div className="flex items-center justify-center py-2">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  {(() => {
                    const radius = 46;
                    const circumference = 2 * Math.PI * radius;
                    let offset = 0;
                    return expenseMeta.map((item) => {
                      const ratio = totalExpenseINR > 0 ? expenses[item.key] / totalExpenseINR : 0;
                      const dash = ratio * circumference;
                      const el = (
                        <circle
                          key={item.key}
                          cx="60"
                          cy="60"
                          r={radius}
                          fill="transparent"
                          stroke={item.color}
                          strokeWidth="14"
                          strokeDasharray={`${dash} ${circumference - dash}`}
                          strokeDashoffset={-offset}
                        />
                      );
                      offset += dash;
                      return el;
                    });
                  })()}
                </svg>
                <div className="absolute text-center">
                  <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Total</div>
                  <div className="text-base font-extrabold text-[var(--text-primary)]">
                    {formatCurrency(totalExpenseINR, currency)}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[var(--bg-accent-soft)]">
                <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Per Person</div>
                <div className="text-base font-extrabold text-blue-600 dark:text-sky-400">
                  {formatCurrency(Math.round(totalExpenseINR / budgetTravellers), currency)}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[var(--bg-accent-soft)]">
                <div className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Per Day</div>
                <div className="text-base font-extrabold text-blue-600 dark:text-sky-400">
                  {formatCurrency(Math.round(totalExpenseINR / budgetDays), currency)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE MAP */}
      {activeSmartTool === 'map' && (
        <div className="trip-card-static rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Interactive Route & Discovery Map — {selectedDest.name}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Click any marker for attraction durations or hotel details.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-page)] border border-[var(--border-color)] cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={showAttractionsLayer}
                  onChange={(e) => setShowAttractionsLayer(e.target.checked)}
                  className="accent-blue-600"
                />
                Attractions (Sky Blue)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-page)] border border-[var(--border-color)] cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={showStaysLayer}
                  onChange={(e) => setShowStaysLayer(e.target.checked)}
                  className="accent-emerald-600"
                />
                Hotels & Stays (Green)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-page)] border border-[var(--border-color)] cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={showRouteLine}
                  onChange={(e) => setShowRouteLine(e.target.checked)}
                  className="accent-blue-600"
                />
                Sightseeing Route
              </label>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[420px] rounded-2xl overflow-hidden border border-[var(--border-color)] z-0"
          />
        </div>
      )}

      {/* 3. WEATHER PREVIEW */}
      {activeSmartTool === 'weather' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl p-6 bg-gradient-to-br from-blue-600 to-slate-900 text-white space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-sky-200 uppercase">Weather Preview</div>
                <h2 className="text-2xl font-extrabold">{selectedDest.name}</h2>
                <p className="text-xs text-blue-100">Best Season: {selectedDest.bestTime}</p>
              </div>
              <CloudSun className="w-10 h-10 text-sky-300" />
            </div>

            <div className="text-5xl font-extrabold">{selectedDest.weather.tempC}°C</div>
            <div className="text-sm font-semibold text-sky-200">{selectedDest.weather.condition}</div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-white/10 text-xs">
                <div className="text-blue-200">Humidity</div>
                <div className="font-extrabold text-base">{selectedDest.weather.humidity}%</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 text-xs">
                <div className="text-blue-200">Wind</div>
                <div className="font-extrabold text-base">{selectedDest.weather.windKmh} km/h</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 text-xs leading-relaxed">
              <strong>AI Packing Tip:</strong> {selectedDest.weather.packingAdvice}
            </div>
          </div>

          <div className="lg:col-span-7 trip-card-static rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-extrabold text-[var(--text-primary)]">4-Day Outlook</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {selectedDest.weather.forecast.map((f) => (
                <div
                  key={f.day}
                  className="p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] text-center space-y-1.5"
                >
                  <div className="text-xs font-bold text-[var(--text-muted)]">{f.day}</div>
                  <CloudSun className="w-6 h-6 text-blue-600 dark:text-sky-400 mx-auto" />
                  <div className="text-sm font-extrabold text-[var(--text-primary)]">
                    {f.highC}° / {f.lowC}°
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">{f.condition}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. AI PACKING CHECKLIST */}
      {activeSmartTool === 'packing' && (
        <div className="trip-card-static rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                AI Packing Checklist
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {packedCount} of {packingItems.length} items packed ({packingProgress}%)
              </p>
              <p className="text-[11px] text-blue-600 dark:text-sky-400 mt-1 font-semibold">
                Personalised for {selectedDest.name} • {packingTripDays} days • {packingTravellers} traveller{packingTravellers > 1 ? 's' : ''} • {activeItinerary?.travelStyle || user.travelStyle}
              </p>
            </div>
            <button
              onClick={handleGenerateAIPacking}
              className="px-4 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5 self-start"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Suggest Items for {selectedDest.name}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label className="text-[11px] font-bold text-[var(--text-muted)]">
              Trip duration
              <select
                value={packingTripDays}
                onChange={(e) => setPackingTripDays(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((days) => (
                  <option key={days} value={days}>{days} day{days > 1 ? 's' : ''}</option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-bold text-[var(--text-muted)]">
              Travellers
              <select
                value={packingTravellers}
                onChange={(e) => setPackingTravellers(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                  <option key={count} value={count}>{count} traveller{count > 1 ? 's' : ''}</option>
                ))}
              </select>
            </label>
            <div className="col-span-2 p-3 rounded-xl bg-[var(--bg-accent-soft)] text-[11px] text-[var(--text-secondary)] flex items-center">
              Suggestions adapt to climate, destination type, itinerary interests, transport and your travel style.
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[var(--bg-page)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-300"
              style={{ width: `${packingProgress}%` }}
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPackingText.trim()) return;
              setPackingItems((prev) => [
                {
                  id: `p-${Date.now()}`,
                  name: newPackingText.trim(),
                  category: newPackingCat,
                  packed: false,
                },
                ...prev,
              ]);
              setNewPackingText('');
            }}
            className="flex flex-wrap sm:flex-nowrap gap-2"
          >
            <select
              value={newPackingCat}
              onChange={(e) => setNewPackingCat(e.target.value as typeof newPackingCat)}
              className="px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
            >
              <option>Clothing</option>
              <option>Electronics</option>
              <option>Toiletries</option>
              <option>Health & Safety</option>
              <option>Gear</option>
            </select>
            <input
              type="text"
              value={newPackingText}
              onChange={(e) => setNewPackingText(e.target.value)}
              placeholder="Add custom packing item..."
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {packingItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center justify-between gap-3"
              >
                <button
                  onClick={() =>
                    setPackingItems((prev) =>
                      prev.map((p) => (p.id === item.id ? { ...p, packed: !p.packed } : p))
                    )
                  }
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      item.packed ? 'text-blue-600 dark:text-sky-400' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold truncate ${
                        item.packed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {item.category} {item.aiRecommended ? '• AI Pick' : ''}
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setPackingItems((prev) => prev.filter((p) => p.id !== item.id))}
                  className="p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TRAVEL CHECKLIST (DOCUMENTS & TICKETS) */}
      {activeSmartTool === 'documents' && (
        <div className="trip-card-static rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Travel Checklist: Documents & Tickets
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {docDoneCount} of {documentItems.length} essentials verified
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newDocText.trim()) return;
              setDocumentItems((prev) => [
                {
                  id: `doc-${Date.now()}`,
                  title: newDocText.trim(),
                  category: 'Tickets & Stays',
                  checked: false,
                },
                ...prev,
              ]);
              setNewDocText('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newDocText}
              onChange={(e) => setNewDocText(e.target.value)}
              placeholder="Add document, visa, or ticket reminder..."
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl btn-primary text-xs font-bold">
              Add Document
            </button>
          </form>

          <div className="space-y-2.5">
            {documentItems.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center justify-between gap-3"
              >
                <button
                  onClick={() =>
                    setDocumentItems((prev) =>
                      prev.map((d) => (d.id === doc.id ? { ...d, checked: !d.checked } : d))
                    )
                  }
                  className="flex items-center gap-3 text-left flex-1"
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      doc.checked ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                  <div>
                    <div
                      className={`text-xs font-bold ${
                        doc.checked ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {doc.title}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {doc.category} {doc.notes ? `• ${doc.notes}` : ''}
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setDocumentItems((prev) => prev.filter((d) => d.id !== doc.id))}
                  className="p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. DESTINATION COMPARISON */}
      {activeSmartTool === 'compare' && (
        <div className="trip-card-static rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Destination Comparison
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Toggle up to 3 destinations to compare budget, climate, and highlights side-by-side.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DESTINATIONS.map((d) => {
                const active = compareDestinationIds.includes(d.id);
                return (
                  <button
                    key={d.id}
                    onClick={() => toggleCompareDestination(d.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-color)]'
                    }`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {compareDestinationIds.map((id) => {
              const d = DESTINATIONS.find((x) => x.id === id);
              if (!d) return null;
              return (
                <div
                  key={d.id}
                  className="rounded-2xl overflow-hidden border border-[var(--border-color)] bg-[var(--bg-page)]"
                >
                  <img src={d.image} alt={d.name} className="w-full h-36 object-cover" />
                  <div className="p-4 space-y-2.5 text-xs">
                    <div>
                      <h3 className="text-base font-extrabold text-[var(--text-primary)]">{d.name}</h3>
                      <p className="text-[11px] text-[var(--text-muted)]">{d.country}</p>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)]">Daily Budget</span>
                      <strong className="text-blue-600 dark:text-sky-400">
                        {formatCurrency(d.estimatedBudgetPerDayINR, currency)}
                      </strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)]">Best Season</span>
                      <strong>{d.bestTime}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)]">Weather</span>
                      <strong>{d.weather.tempC}°C ({d.weather.condition})</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)]">Ideal Duration</span>
                      <strong>{d.idealDays} Days</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-[var(--text-muted)]">Safety Score</span>
                      <strong>{d.safetyRating} / 5</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. CURRENCY CONVERTER */}
      {activeSmartTool === 'currency' && (
        <div className="trip-card-static rounded-3xl p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Currency Converter</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Convert travel budgets instantly across INR, USD, EUR, GBP, AED, JPY, THB, and SGD.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-7 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Amount</label>
              <input
                type="number"
                min={0}
                value={convAmount}
                onChange={(e) => setConvAmount(Number(e.target.value) || 0)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-[var(--text-muted)]">From</label>
              <select
                value={fromCurr}
                onChange={(e) => setFromCurr(e.target.value as CurrencyCode)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm font-bold"
              >
                {(Object.keys(CURRENCY_RATES_FROM_INR) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c} - {CURRENCY_RATES_FROM_INR[c].name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-center">
              <button
                onClick={() => {
                  setFromCurr(toCurr);
                  setToCurr(fromCurr);
                }}
                className="p-2.5 rounded-xl bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 hover:bg-blue-600 hover:text-white transition-colors"
                aria-label="Swap currencies"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-[var(--text-muted)]">To</label>
              <select
                value={toCurr}
                onChange={(e) => setToCurr(e.target.value as CurrencyCode)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm font-bold"
              >
                {(Object.keys(CURRENCY_RATES_FROM_INR) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c} - {CURRENCY_RATES_FROM_INR[c].name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-accent-soft)] flex items-center justify-between">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Converted Total</div>
              <div className="text-2xl font-extrabold text-blue-600 dark:text-sky-400">
                {CURRENCY_RATES_FROM_INR[toCurr].symbol}
                {convertedValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} {toCurr}
              </div>
            </div>
            <div className="flex gap-1.5">
              {[1000, 5000, 25000].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setConvAmount(preset)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-[11px] font-bold"
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. TRAVEL SAFETY TIPS & EMERGENCY CONTACTS */}
      {activeSmartTool === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="trip-card-static rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                Safety Tips — {selectedDest.name}
              </h2>
              <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                Safety Score {selectedDest.safetyRating}/5
              </span>
            </div>
            <ul className="space-y-2.5">
              {selectedDest.safetyTips.map((tip) => (
                <li
                  key={tip}
                  className="p-3.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)] flex items-start gap-2.5"
                >
                  <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="trip-card-static rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-rose-500" />
              Emergency Contacts ({selectedDest.country})
            </h2>
            <div className="space-y-3">
              {selectedDest.emergencyContacts.map((c) => (
                <div
                  key={c.label}
                  className="p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-[var(--text-primary)]">{c.label}</span>
                  <a
                    href={`tel:${c.number}`}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-extrabold"
                  >
                    {c.number}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 9. REVIEWS & RATINGS */}
      {activeSmartTool === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleReviewSubmit} className="lg:col-span-5 trip-card-static rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[var(--text-primary)]">
              Share Your Trip Review
            </h2>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Destination</label>
              <select
                value={revTargetId}
                onChange={(e) => setRevTargetId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              >
                <optgroup label="Saved destinations">
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}, {d.country}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="More popular cities">
                  {SMART_CITY_OPTIONS.map((city) => (
                    <option key={getCityId(city.name)} value={getCityId(city.name)}>
                      {city.name}, {city.country}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Rating</label>
              <div className="flex gap-1.5 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRevRating(star)}
                    className="p-1.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)]"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= revRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Headline</label>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="e.g. Unforgettable sunrise walk"
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Review</label>
              <textarea
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share helpful tips for fellow travellers..."
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl btn-primary text-xs font-bold">
              Publish Review
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="trip-card-static rounded-3xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                      {rev.avatar}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-[var(--text-primary)]">{rev.author}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {rev.targetName} ({rev.targetType}) • {rev.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">{rev.title}</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
