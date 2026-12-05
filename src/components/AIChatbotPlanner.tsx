import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BedDouble,
  Bookmark,
  Bot,
  CalendarPlus,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Download,
  Edit3,
  Heart,
  Layers3,
  Luggage,
  Map as MapIcon,
  MapPin,
  Plane,
  Plus,
  RefreshCw,
  Route,
  Send,
  Share2,
  Sparkles,
  Trash2,
  User,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, formatCurrency } from '../data/travelData';
import { generateAIItinerary, askQuickAssistant, ItineraryPromptInput } from '../services/aiService';
import { ChatMessage, Itinerary, ItineraryDay, ItinerarySlot } from '../types';

const SUGGESTED_PROMPTS = [
  'Plan a 4-day Mid-Range trip from Mumbai to Jaipur for 2 with heritage & local food',
  'Create a 5-day romantic trip to Bali with beaches, temples, and boutique stays',
  '3-day budget adventure getaway from Delhi to Rishikesh for 4 friends',
  '5-day Kyoto cultural & matcha trip for 2 travellers',
];

const INTEREST_OPTIONS = [
  'Heritage & History',
  'Beaches & Coast',
  'Adventure & Treks',
  'Local Food & Cafés',
  'Nature & Scenic',
  'Shopping & Markets',
  'Wellness & Spa',
];

const FOOD_OPTIONS = ['All Local Cuisine', 'Vegetarian', 'Vegan', 'Street Food & Cafés', 'Fine Dining'];
const TRANSPORT_OPTIONS = ['Flight', 'Train', 'Bus', 'Road Trip'];
const STYLE_OPTIONS = ['Balanced Explorer', 'Cultural Immersion', 'Adventure & Outdoors', 'Relaxed Romantic', 'Backpacker'];

export const AIChatbotPlanner: React.FC = () => {
  const {
    plannerPrefill,
    activeItinerary,
    setActiveItinerary,
    saveItinerary,
    updateSavedItinerary,
    addTrip,
    toggleWishlist,
    isInWishlist,
    recordSearch,
    currency,
    showToast,
    setActiveTab,
  } = useApp();

  const [form, setForm] = useState<ItineraryPromptInput>({
    originCity: plannerPrefill.originCity || 'Mumbai',
    destination: plannerPrefill.destination || 'Jaipur',
    startDate: plannerPrefill.startDate || '2026-12-20',
    endDate: plannerPrefill.endDate || '2026-12-23',
    travellers: plannerPrefill.travellers || 2,
    budgetTier: plannerPrefill.budgetTier || 'Mid-Range',
    travelStyle: 'Balanced Explorer',
    foodPreference: 'All Local Cuisine',
    transportMode: 'Flight',
    interests: ['Heritage & History', 'Local Food & Cafés'],
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'Hi! I am TripWise AI. Tell me your starting city, destination, dates, budget, food style, and transport preference—or pick a quick prompt below—and I will craft your personalized day-by-day itinerary!',
      timestamp: 'Just now',
      quickReplies: ['Generate my trip now', 'Switch to Budget mode', 'Add Adventure focus', 'Prefer Vegetarian food'],
    },
  ]);

  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [variationCounter, setVariationCounter] = useState(0);
  const [aiSourceBadge, setAiSourceBadge] = useState<'ai-api' | 'smart-engine' | null>(null);

  const [editingSlot, setEditingSlot] = useState<{ dayIdx: number; slot: ItinerarySlot } | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [plannerView, setPlannerView] = useState<'timeline' | 'map' | 'calendar'>('timeline');
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const mapDestination = activeItinerary
    ? DESTINATIONS.find(
        (destination) =>
          activeItinerary.destination.toLowerCase().includes(destination.name.toLowerCase()) ||
          destination.name.toLowerCase().includes(
            activeItinerary.destination.split(',')[0].trim().toLowerCase()
          )
      )
    : undefined;
  const activityBudgetINR = activeItinerary?.days.reduce((sum, day) => sum + day.dailyBudgetINR, 0) ?? 0;
  const stayBudgetINR = activeItinerary
    ? activeItinerary.hotelSuggestion.estimatedPerNightINR * Math.max(1, activeItinerary.days.length - 1)
    : 0;
  const transportBudgetINR = activeItinerary?.transportRecommendation.estimatedRoundTripINR ?? 0;
  const budgetBreakdown = [
    { label: 'Stays', amount: stayBudgetINR, color: 'bg-blue-600', dot: 'bg-blue-600' },
    { label: 'Transport', amount: transportBudgetINR, color: 'bg-indigo-500', dot: 'bg-indigo-500' },
    { label: 'Activities & food', amount: activityBudgetINR, color: 'bg-sky-400', dot: 'bg-sky-400' },
  ];
  const budgetBreakdownTotal = budgetBreakdown.reduce((sum, item) => sum + item.amount, 0);
  const activeCalendarDay = activeItinerary?.days[
    Math.min(selectedCalendarDay, Math.max(activeItinerary.days.length - 1, 0))
  ];

  useEffect(() => {
    setSelectedCalendarDay(0);
  }, [activeItinerary?.id]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      originCity: plannerPrefill.originCity || prev.originCity,
      destination: plannerPrefill.destination || prev.destination,
      startDate: plannerPrefill.startDate || prev.startDate,
      endDate: plannerPrefill.endDate || prev.endDate,
      travellers: plannerPrefill.travellers || prev.travellers,
      budgetTier: plannerPrefill.budgetTier || prev.budgetTier,
    }));
  }, [plannerPrefill]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (plannerView !== 'map' || !mapDestination || !mapContainerRef.current) return;

    mapInstanceRef.current?.remove();
    const map = L.map(mapContainerRef.current, { scrollWheelZoom: false }).setView(
      mapDestination.coordinates,
      12
    );
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    L.circleMarker(mapDestination.coordinates, {
      radius: 10,
      color: '#1E3A8A',
      fillColor: '#2563EB',
      fillOpacity: 0.96,
      weight: 3,
    })
      .addTo(map)
      .bindPopup(`<strong>${mapDestination.name}</strong><br/>Trip destination`);

    const routeCoordinates: L.LatLngExpression[] = [mapDestination.coordinates];
    mapDestination.attractions.forEach((attraction, index) => {
      routeCoordinates.push(attraction.coordinates);
      L.circleMarker(attraction.coordinates, {
        radius: 8,
        color: '#0369A1',
        fillColor: '#38BDF8',
        fillOpacity: 0.95,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(`<strong>${index + 1}. ${attraction.name}</strong><br/>${attraction.duration}`);
    });

    if (routeCoordinates.length > 1) {
      L.polyline(routeCoordinates, {
        color: '#2563EB',
        weight: 3,
        opacity: 0.8,
        dashArray: '7, 8',
      }).addTo(map);
      map.fitBounds(L.latLngBounds(routeCoordinates), { padding: [36, 36], maxZoom: 13 });
    }

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 120);
    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      if (mapInstanceRef.current === map) mapInstanceRef.current = null;
    };
  }, [mapDestination, plannerView]);

  const toggleInterest = (item: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(item)
        ? prev.interests.filter((x) => x !== item)
        : [...prev.interests, item],
    }));
  };

  const runGeneration = async (customInput?: ItineraryPromptInput, userMessageText?: string) => {
    if (isTyping) return;
    const payload = customInput || form;
    if (!payload.destination.trim()) {
      showToast('Please enter a destination first.', 'warning');
      return;
    }

    if (userMessageText) {
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          content: userMessageText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }

    setIsTyping(true);
    recordSearch({
      from: payload.originCity,
      to: payload.destination,
      startDate: payload.startDate,
      endDate: payload.endDate,
      travellers: payload.travellers,
    });

    await new Promise((r) => setTimeout(r, 700));
    const nextVar = variationCounter + 1;
    setVariationCounter(nextVar);

    const { itinerary, source } = await generateAIItinerary(payload, nextVar);
    setAiSourceBadge(source);
    setActiveItinerary(itinerary);
    setIsTyping(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: `I've generated your "${itinerary.title}" from ${itinerary.originCity} to ${itinerary.destination} (${itinerary.travellers} ${itinerary.travellers === 1 ? 'traveller' : 'travellers'}, ${itinerary.budgetTier}, ${itinerary.transportMode}). Estimated total budget: ${formatCurrency(itinerary.totalEstimatedCostINR, currency)}. Review the day-wise plan on the right, or tell me what you'd like to tweak!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        itineraryId: itinerary.id,
        quickReplies: [
          'Regenerate with fresh stops',
          'Make it more budget-friendly',
          'Focus more on local food',
          'Upgrade to Luxury stays',
        ],
      },
    ]);
  };

  const parseNaturalPrompt = (text: string): ItineraryPromptInput => {
    const next = { ...form };
    const lower = text.toLowerCase();

    const destMatch = DESTINATIONS.find((d) => lower.includes(d.name.toLowerCase()) || lower.includes(d.country.toLowerCase()));
    if (destMatch) next.destination = destMatch.name;

    const fromMatch = text.match(/from\s+([A-Za-z\s]+?)(?:\s+to|\s+for|,|$)/i);
    if (fromMatch?.[1]) next.originCity = fromMatch[1].trim();

    const toMatch = text.match(/\bto\s+([A-Za-z\s]+?)(?:\s+for|\s+with|,|$)/i);
    if (toMatch?.[1] && !destMatch) next.destination = toMatch[1].trim();

    if (lower.includes('budget')) next.budgetTier = 'Budget';
    if (lower.includes('luxury')) next.budgetTier = 'Luxury';
    if (lower.includes('mid-range') || lower.includes('comfort')) next.budgetTier = 'Mid-Range';

    if (lower.includes('vegetarian') || lower.includes('veg')) next.foodPreference = 'Vegetarian';
    if (lower.includes('vegan')) next.foodPreference = 'Vegan';
    if (lower.includes('street food')) next.foodPreference = 'Street Food & Cafés';

    if (lower.includes('train')) next.transportMode = 'Train';
    else if (lower.includes('bus')) next.transportMode = 'Bus';
    else if (lower.includes('road')) next.transportMode = 'Road Trip';
    else if (lower.includes('flight')) next.transportMode = 'Flight';

    const daysMatch = lower.match(/(\d+)\s*-?\s*day/);
    if (daysMatch) {
      const count = Math.max(1, Math.min(7, Number(daysMatch[1])));
      const start = new Date(next.startDate || '2026-12-20');
      const end = new Date(start);
      end.setDate(start.getDate() + count - 1);
      next.endDate = end.toISOString().split('T')[0];
    }

    const travMatch = lower.match(/for\s+(\d+)/);
    if (travMatch) next.travellers = Math.max(1, Math.min(10, Number(travMatch[1])));

    return next;
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping) return;
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatInput('');

    const lower = trimmed.toLowerCase();
    const asksForPlan = /\b(plan|itinerary|generate|create|build|schedule|make me|design)\b/.test(lower);
    const asksForAdvice =
      /\b(what|where|when|how|recommend|suggest|tell me|best|good|weather|pack|visa|safe|safety|food|restaurant|budget|cost|cheap|transport|activities|highlights|eat)\b/.test(
        lower
      );
    const isConversationalQuestion = asksForAdvice && !asksForPlan;

    if (isConversationalQuestion) {
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          content: trimmed,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(true);
      let reply: string;
      try {
        reply = await askQuickAssistant(trimmed, form.destination);
      } catch {
        reply = 'I could not answer that just now. Please try again, or open the full itinerary planner to continue.';
      } finally {
        setIsTyping(false);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          quickReplies: ['Generate my trip now', 'Plan a 4-day trip to Jaipur', 'Plan a 5-day Bali escape'],
        },
      ]);
      return;
    }

    const updated = parseNaturalPrompt(trimmed);
    setForm(updated);
    await runGeneration(updated, trimmed);
  };

  const handleQuickReply = async (reply: string) => {
    let updated = { ...form };
    if (reply.toLowerCase().includes('budget')) updated.budgetTier = 'Budget';
    if (reply.toLowerCase().includes('luxury')) updated.budgetTier = 'Luxury';
    if (reply.toLowerCase().includes('vegetarian')) updated.foodPreference = 'Vegetarian';
    if (reply.toLowerCase().includes('adventure')) {
      updated.interests = Array.from(new Set([...updated.interests, 'Adventure & Treks']));
    }
    if (reply.toLowerCase().includes('local food')) {
      updated.interests = Array.from(new Set([...updated.interests, 'Local Food & Cafés']));
    }
    setForm(updated);
    await runGeneration(updated, reply);
  };

  const updateItineraryDays = (days: ItineraryDay[]) => {
    if (!activeItinerary) return;
    const nights = Math.max(1, days.length - 1);
    const updatedItinerary: Itinerary = {
      ...activeItinerary,
      days,
      totalEstimatedCostINR:
        days.reduce((sum, day) => sum + day.dailyBudgetINR, 0) +
        activeItinerary.hotelSuggestion.estimatedPerNightINR * nights +
        activeItinerary.transportRecommendation.estimatedRoundTripINR,
    };
    setActiveItinerary(updatedItinerary);
    if (updatedItinerary.isSaved) updateSavedItinerary(updatedItinerary);
  };

  const handleSaveEditedSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItinerary || !editingSlot) return;

    const updatedDays = activeItinerary.days.map((day, idx) => {
      if (idx !== editingSlot.dayIdx) return day;
      const slots = day.slots.map((s) => (s.id === editingSlot.slot.id ? editingSlot.slot : s));
      const dailyBudgetINR = slots.reduce((sum, s) => sum + s.estimatedCostINR, 0);
      return { ...day, slots, dailyBudgetINR };
    });

    updateItineraryDays(updatedDays);
    setEditingSlot(null);
    showToast('Activity updated and budget recalculated!', 'success');
  };

  const handleDeleteSlot = (dayIdx: number, slotId: string) => {
    if (!activeItinerary) return;
    const updatedDays = activeItinerary.days.map((day, idx) => {
      if (idx !== dayIdx) return day;
      const slots = day.slots.filter((s) => s.id !== slotId);
      return { ...day, slots, dailyBudgetINR: slots.reduce((sum, s) => sum + s.estimatedCostINR, 0) };
    });
    updateItineraryDays(updatedDays);
    showToast('Activity removed from day plan.', 'info');
  };

  const handleAddCustomSlot = (dayIdx: number) => {
    if (!activeItinerary) return;
    const newSlot: ItinerarySlot = {
      id: `custom-${Date.now()}`,
      period: 'Evening',
      time: '08:00 PM',
      title: 'Custom Local Exploration',
      type: 'Experience',
      location: activeItinerary.destination.split(',')[0],
      description: 'Added custom stop — click edit to customize details and budget.',
      estimatedCostINR: 600,
      travelTime: '15 mins',
    };
    const updatedDays = activeItinerary.days.map((d, idx) => {
      if (idx !== dayIdx) return d;
      const slots = [...d.slots, newSlot];
      return { ...d, slots, dailyBudgetINR: slots.reduce((s, x) => s + x.estimatedCostINR, 0) };
    });
    updateItineraryDays(updatedDays);
    setEditingSlot({ dayIdx, slot: newSlot });
  };

  const handleDownloadPDF = () => {
    if (!activeItinerary) return;
    showToast('Opening print-ready PDF view for your itinerary...', 'info');
    setTimeout(() => window.print(), 250);
  };

  const handleAddToMyTrips = () => {
    if (!activeItinerary) return;
    saveItinerary(activeItinerary);
    const matched = DESTINATIONS.find((d) =>
      activeItinerary.destination.toLowerCase().includes(d.name.toLowerCase())
    );
    addTrip({
      id: `trip-${Date.now()}`,
      title: activeItinerary.title,
      originCity: activeItinerary.originCity,
      destination: activeItinerary.destination,
      destinationImage:
        matched?.image ||
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      startDate: activeItinerary.startDate,
      endDate: activeItinerary.endDate,
      travellers: activeItinerary.travellers,
      status: 'upcoming',
      totalBudgetINR: activeItinerary.totalEstimatedCostINR,
      itineraryId: activeItinerary.id,
      notes: `${activeItinerary.budgetTier} • ${activeItinerary.transportMode} • ${activeItinerary.foodPreference}`,
      timelineMilestones: activeItinerary.days.map((d) => ({
        label: `Day ${d.day}: ${d.theme}`,
        date: d.dateLabel,
        done: false,
      })),
    });
    showToast('Added itinerary to My Trips dashboard!', 'success');
  };

  const buildShareText = (it: Itinerary) =>
    `${it.title} (${it.startDate} → ${it.endDate})\nOrigin: ${it.originCity} → ${it.destination}\nTravellers: ${it.travellers} • Budget: ${formatCurrency(it.totalEstimatedCostINR, currency)}\n\n` +
    it.days
      .map(
        (d) =>
          `Day ${d.day} (${d.dateLabel}) - ${d.theme}:\n` +
          d.slots.map((s) => `  • [${s.time}] ${s.title} (${s.location})`).join('\n')
      )
      .join('\n\n');

  const handleCopyShare = async () => {
    if (!activeItinerary) return;
    try {
      await navigator.clipboard.writeText(buildShareText(activeItinerary));
      setCopiedShare(true);
      showToast('Shareable itinerary copied to clipboard!', 'success');
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      showToast('Copy from the share box below.', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TripWise AI Itinerary Studio</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Your next trip, beautifully planned.
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            A thoughtful itinerary, shaped around your dates, travel style, and budget.
          </p>
        </div>
        {aiSourceBadge && (
          <span className="self-start md:self-auto px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {aiSourceBadge === 'ai-api' ? 'Powered by Live AI API' : 'TripWise Smart Engine Active'}
          </span>
        )}
      </div>

      {/* Main Split Workspace: Left Chat + Preferences | Right Live Day-Wise Itinerary */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] xl:gap-6">
        {/* LEFT COLUMN: Trip Preferences + Interactive Chatbot */}
        <div className="flex flex-col gap-4 no-print lg:sticky lg:top-24 lg:self-start">
          {/* Quick Preference Controls */}
          <details className="trip-card-static order-2 rounded-3xl group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400">
                  <Compass className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-xs font-extrabold text-[var(--text-primary)]">Trip preferences</span>
                  <span className="block text-[10px] text-[var(--text-muted)]">Dates, budget, pace & interests</span>
                </span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-4 border-t border-[var(--border-color)] p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[var(--text-primary)]">Trip Parameters</h2>
                <span className="text-[11px] font-semibold text-blue-600 dark:text-sky-400">
                  Synced with AI Chat
                </span>
              </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">From</label>
                <input
                  type="text"
                  value={form.originCity}
                  onChange={(e) => setForm({ ...form, originCity: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Destination</label>
                <input
                  type="text"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  list="ai-dest-suggestions"
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                />
                <datalist id="ai-dest-suggestions">
                  {DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  min={form.startDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Travellers</label>
                <select
                  value={form.travellers}
                  onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Person' : 'People'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Budget</label>
                <select
                  value={form.budgetTier}
                  onChange={(e) =>
                    setForm({ ...form, budgetTier: e.target.value as ItineraryPromptInput['budgetTier'] })
                  }
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="Budget">Budget</option>
                  <option value="Mid-Range">Mid-Range</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Transport</label>
                <select
                  value={form.transportMode}
                  onChange={(e) => setForm({ ...form, transportMode: e.target.value })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  {TRANSPORT_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Travel Style</label>
                <select
                  value={form.travelStyle}
                  onChange={(e) => setForm({ ...form, travelStyle: e.target.value })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  {STYLE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Food Preference</label>
                <select
                  value={form.foodPreference}
                  onChange={(e) => setForm({ ...form, foodPreference: e.target.value })}
                  className="w-full mt-1 px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  {FOOD_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[var(--text-muted)] block mb-1.5">
                Interests
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((interest) => {
                  const selected = form.interests.includes(interest);
                  return (
                    <button
                      type="button"
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                        selected
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-blue-400'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                runGeneration(
                  form,
                  `Plan a ${form.budgetTier} trip from ${form.originCity} to ${form.destination} (${form.startDate} to ${form.endDate}) for ${form.travellers} travellers via ${form.transportMode}.`
                )
              }
              disabled={isTyping}
              className="w-full py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isTyping ? 'Crafting Itinerary...' : 'Generate Personalized Itinerary'}</span>
            </button>
            </div>
          </details>

          {/* Chat Thread */}
          <div className="trip-card-static order-1 flex h-[min(60vh,520px)] min-h-[420px] flex-col overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-gradient-to-r from-blue-700 to-sky-500 px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">TripWise AI Planner</div>
                  <div className="flex items-center gap-1.5 text-[10px] text-blue-50">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    Ready to design your next trip
                  </div>
                </div>
                <Sparkles className="ml-auto h-4 w-4 text-sky-100" />
              </div>
            </div>

            {/* Suggested Prompts Strip */}
            <div className="px-3 py-2 border-b border-[var(--border-color)] flex gap-1.5 overflow-x-auto scrollbar-none">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  disabled={isTyping}
                  onClick={() => {
                    const parsed = parseNaturalPrompt(prompt);
                    setForm(parsed);
                    runGeneration(parsed, prompt);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[var(--bg-page)] border border-[var(--border-color)] hover:border-blue-500 text-[10px] font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                >
                  {prompt.slice(0, 42)}...
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className="max-w-[82%] space-y-2">
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : 'bg-[var(--bg-page)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-bl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {msg.quickReplies && msg.role === 'assistant' && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.quickReplies.map((qr) => (
                          <button
                            key={qr}
                            disabled={isTyping}
                            onClick={() => handleQuickReply(qr)}
                            className="px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] hover:bg-blue-600 hover:text-white text-blue-700 dark:text-sky-300 text-[10px] font-bold transition-colors"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-[var(--text-primary)] flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce [animation-delay:300ms]" />
                    <span className="text-[11px] text-[var(--text-muted)] ml-1">Planning routes & dining...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleChatSubmit} className="p-3 border-t border-[var(--border-color)] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask e.g. '4-day trip from Delhi to Bali for 2 with beaches'..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={isTyping}
                aria-label="Send message"
                className="px-3.5 py-2 rounded-xl btn-primary flex items-center justify-center disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Generated Day-Wise Itinerary Display */}
        <div className="min-w-0 space-y-5">
          {isTyping ? (
            <div className="trip-card-static rounded-3xl p-6 space-y-4 animate-pulse">
              <div className="h-7 w-2/3 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-1/2 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              </div>
              <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ) : !activeItinerary ? (
            <div className="trip-card-static rounded-3xl p-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                Your Personalized Itinerary Will Appear Here
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                Pick a suggested prompt, customize your trip parameters on the left, or chat with TripWise AI to generate morning, afternoon, and evening activities with budgets and transit times.
              </p>
              <button
                onClick={() => runGeneration(form, `Plan my trip to ${form.destination}`)}
                className="px-6 py-3 rounded-xl btn-primary text-xs font-bold inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate Sample {form.destination} Plan</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Itinerary Summary Banner & Actions */}
              <div className="trip-card-static rounded-3xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-blue-600 dark:text-sky-400 uppercase tracking-wider">
                      <span>{activeItinerary.originCity} → {activeItinerary.destination}</span>
                      <span>•</span>
                      <span>{activeItinerary.startDate} to {activeItinerary.endDate}</span>
                    </div>
                    {editingTitle ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (titleDraft.trim()) {
                            const updated = { ...activeItinerary, title: titleDraft.trim() };
                            setActiveItinerary(updated);
                            if (updated.isSaved) updateSavedItinerary(updated);
                            showToast('Itinerary title updated!', 'success');
                          }
                          setEditingTitle(false);
                        }}
                        className="mt-1 flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={titleDraft}
                          onChange={(e) => setTitleDraft(e.target.value)}
                          autoFocus
                          className="px-3 py-1.5 rounded-xl bg-[var(--bg-page)] border border-blue-500 text-lg font-extrabold text-[var(--text-primary)]"
                        />
                        <button type="submit" className="px-3 py-1.5 rounded-xl btn-primary text-xs font-bold">
                          Save
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2 mt-1">
                        <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
                          {activeItinerary.title}
                        </h2>
                        <button
                          onClick={() => {
                            setTitleDraft(activeItinerary.title);
                            setEditingTitle(true);
                          }}
                          title="Edit itinerary title"
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-blue-600 hover:bg-[var(--bg-accent-soft)] no-print"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--text-primary)] font-semibold">
                        {activeItinerary.travellers} {activeItinerary.travellers === 1 ? 'Traveller' : 'Travellers'}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--text-primary)] font-semibold">
                        {activeItinerary.budgetTier}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--text-primary)] font-semibold">
                        {activeItinerary.foodPreference}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] text-[var(--text-primary)] font-semibold">
                        {activeItinerary.transportMode}
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      Estimated Trip Total
                    </div>
                    <div className="text-2xl font-extrabold text-blue-600 dark:text-sky-400">
                      {formatCurrency(activeItinerary.totalEstimatedCostINR, currency)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Includes stays, transit & activities
                    </div>
                  </div>
                </div>

                {/* Action Toolbar: Save, Regenerate, Download PDF, Share, Wishlist, Add to My Trips */}
                <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--border-color)] no-print">
                  <button
                    onClick={() => {
                      saveItinerary(activeItinerary);
                      showToast('Itinerary saved to My Trips library!', 'success');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700 transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{activeItinerary.isSaved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    onClick={handleAddToMyTrips}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Add to My Trips</span>
                  </button>

                  <button
                    onClick={() => runGeneration(form, 'Regenerate itinerary with fresh activity suggestions')}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Regenerate</span>
                  </button>

                  <button
                    onClick={handleDownloadPDF}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    onClick={() => setShareModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:border-blue-500 text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>

                  <button
                    onClick={() =>
                      toggleWishlist({
                        category: 'Itineraries',
                        title: activeItinerary.title,
                        subtitle: `${activeItinerary.originCity} → ${activeItinerary.destination}`,
                        meta: formatCurrency(activeItinerary.totalEstimatedCostINR, currency),
                        refId: activeItinerary.id,
                      })
                    }
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                      isInWishlist(activeItinerary.title)
                        ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300'
                        : 'border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isInWishlist(activeItinerary.title) ? 'fill-current' : ''}`} />
                    <span>Wishlist</span>
                  </button>
                </div>

                {/* Hotel & Transport Recommendations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--border-color)] flex gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <BedDouble className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase text-blue-600 dark:text-sky-400">
                        Recommended Stay ({activeItinerary.hotelSuggestion.type})
                      </div>
                      <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                        {activeItinerary.hotelSuggestion.name}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                        {activeItinerary.hotelSuggestion.reason}
                      </p>
                      <button
                        onClick={() => setActiveTab('stays')}
                        className="mt-1.5 text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline no-print"
                      >
                        ~{formatCurrency(activeItinerary.hotelSuggestion.estimatedPerNightINR, currency)}/night • View Stays →
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--border-color)] flex gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-sky-500 text-white flex items-center justify-center shrink-0">
                      <Plane className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase text-blue-600 dark:text-sky-400">
                        Transport Strategy ({activeItinerary.transportRecommendation.mode})
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                        {activeItinerary.transportRecommendation.summary}
                      </p>
                      <button
                        onClick={() => setActiveTab('transport')}
                        className="mt-1.5 text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline no-print"
                      >
                        Est. {formatCurrency(activeItinerary.transportRecommendation.estimatedRoundTripINR, currency)} • Check Partners →
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <motion.section
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                className="trip-card-static rounded-[1.75rem] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                      <Wallet className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                      Budget overview
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">A clear view of your estimated trip spend</p>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Trip total</div>
                    <div className="text-xl font-extrabold tracking-tight text-blue-700 dark:text-sky-300">
                      {formatCurrency(activeItinerary.totalEstimatedCostINR, currency)}
                    </div>
                  </div>
                </div>

                <div
                  className="mt-4 flex h-3 overflow-hidden rounded-full bg-[var(--bg-accent-soft)]"
                  role="img"
                  aria-label={`Budget breakdown: ${budgetBreakdown.map((part) => `${part.label} ${formatCurrency(part.amount, currency)}`).join(', ')}`}
                >
                  {budgetBreakdown.map((part) => (
                    <span
                      key={part.label}
                      className={`${part.color} transition-[width] duration-700 ease-out`}
                      style={{
                        width: `${budgetBreakdownTotal ? (part.amount / budgetBreakdownTotal) * 100 : 0}%`,
                      }}
                    />
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {budgetBreakdown.map((part) => (
                    <div key={part.label} className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${part.dot}`} />
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold text-[var(--text-muted)]">{part.label}</div>
                        <div className="text-xs font-extrabold text-[var(--text-primary)]">
                          {formatCurrency(part.amount, currency)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>

              {activeItinerary.packingTips?.length ? (
                <motion.section
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                  className="trip-card-static rounded-[1.75rem] p-5 sm:p-6"
                >
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                    <Luggage className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                    Seasonal packing suggestions
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    Based on {activeItinerary.destination} and your {activeItinerary.startDate} travel dates
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {activeItinerary.packingTips.map((tip) => (
                      <div
                        key={tip}
                        className="flex items-start gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2.5 text-xs text-[var(--text-secondary)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-sky-400" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </motion.section>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[var(--text-primary)]">Your itinerary</h3>
                  <p className="text-[11px] text-[var(--text-muted)]">Switch between your schedule, map, and trip calendar</p>
                </div>
                <div
                  role="tablist"
                  aria-label="Itinerary view"
                  className="inline-flex w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] p-1 sm:w-auto"
                >
                  {([
                    { id: 'timeline', label: 'Timeline', Icon: Route },
                    { id: 'map', label: 'Map', Icon: MapIcon },
                    { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
                  ] as const).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={plannerView === id}
                      onClick={() => setPlannerView(id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition-all sm:flex-none ${
                        plannerView === id
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-accent-soft)] hover:text-blue-600 dark:hover:text-sky-300'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={plannerView}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                >
                  {plannerView === 'timeline' && (
                    <div className="space-y-5">
                      {activeItinerary.days.map((day, dayIdx) => (
                        <motion.section
                          key={day.day}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.12 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                          className="trip-card-static rounded-[1.75rem] p-5 sm:p-6"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                                  Day {day.day}
                                </span>
                                <span className="text-xs font-semibold text-[var(--text-muted)]">{day.dateLabel}</span>
                              </div>
                              <h4 className="mt-2 text-base font-extrabold text-[var(--text-primary)] sm:text-lg">{day.theme}</h4>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Day budget</div>
                                <div className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-blue-600 dark:text-sky-400">
                                  <Wallet className="h-3.5 w-3.5" />
                                  {formatCurrency(day.dailyBudgetINR, currency)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddCustomSlot(dayIdx)}
                                className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-2.5 text-blue-600 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-600 hover:text-white dark:text-sky-400 no-print"
                                title="Add activity to this day"
                                aria-label={`Add activity to day ${day.day}`}
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="relative mt-5 space-y-3">
                            <span aria-hidden="true" className="absolute bottom-5 left-[17px] top-5 w-px bg-gradient-to-b from-blue-400 via-sky-300 to-transparent" />
                            {day.slots.map((slot, slotIdx) => (
                              <motion.article
                                key={slot.id}
                                initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: prefersReducedMotion ? 0 : 0.22, delay: prefersReducedMotion ? 0 : slotIdx * 0.035 }}
                                className="relative grid grid-cols-[36px_minmax(0,1fr)] items-start gap-3"
                              >
                                <span className="relative z-10 mt-4 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[var(--bg-card)] bg-blue-600 text-[10px] font-extrabold text-white shadow-md shadow-blue-600/20">
                                  {slotIdx + 1}
                                </span>
                                <div className="group min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_12px_28px_-20px_rgba(37,99,235,.65)]">
                                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                    <div className="min-w-0 flex-1 space-y-2">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-md bg-blue-100 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                                          {slot.period}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)]">
                                          <Clock className="h-3 w-3 text-blue-500" />
                                          {slot.time}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                          {slot.type === 'Restaurant' ? (
                                            <Utensils className="h-3 w-3 text-amber-500" />
                                          ) : (
                                            <MapPin className="h-3 w-3 text-blue-500" />
                                          )}
                                          {slot.location}
                                        </span>
                                      </div>
                                      <h5 className="text-sm font-extrabold text-[var(--text-primary)]">{slot.title}</h5>
                                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{slot.description}</p>
                                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[10px] text-[var(--text-muted)]">
                                        <span>Transit: <strong className="text-[var(--text-primary)]">{slot.travelTime}</strong></span>
                                        <span>
                                          Est. cost:{' '}
                                          <strong className="text-blue-600 dark:text-sky-400">
                                            {slot.estimatedCostINR === 0 ? 'Free' : formatCurrency(slot.estimatedCostINR, currency)}
                                          </strong>
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5 no-print sm:flex-col">
                                      <button
                                        type="button"
                                        onClick={() => setEditingSlot({ dayIdx, slot: { ...slot } })}
                                        className="rounded-lg border border-[var(--border-color)] p-2 text-[var(--text-secondary)] transition-colors hover:border-blue-400 hover:text-blue-600"
                                        title="Edit activity"
                                        aria-label={`Edit ${slot.title}`}
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSlot(dayIdx, slot.id)}
                                        className="rounded-lg border border-[var(--border-color)] p-2 text-[var(--text-secondary)] transition-colors hover:border-rose-400 hover:text-rose-500"
                                        title="Remove activity"
                                        aria-label={`Remove ${slot.title}`}
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.article>
                            ))}
                          </div>
                        </motion.section>
                      ))}
                    </div>
                  )}

                  {plannerView === 'map' && (
                    <section className="trip-card-static overflow-hidden rounded-[1.75rem]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] p-5">
                        <div>
                          <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                            <MapIcon className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                            {activeItinerary.destination} route map
                          </h4>
                          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Explore destination highlights and tap markers for details</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-accent-soft)] px-3 py-1.5 text-[10px] font-bold text-blue-700 dark:text-sky-300">
                          <Layers3 className="h-3.5 w-3.5" />
                          {mapDestination ? `${mapDestination.attractions.length} mapped highlights` : 'Map search'}
                        </span>
                      </div>
                      {mapDestination ? (
                        <>
                          <div
                            ref={mapContainerRef}
                            className="h-[320px] w-full bg-[var(--bg-page-subtle)] sm:h-[420px]"
                            aria-label={`Interactive map of ${mapDestination.name}`}
                          />
                          <div className="flex flex-wrap gap-2 border-t border-[var(--border-color)] p-4">
                            {mapDestination.attractions.map((attraction, index) => (
                              <span key={attraction.name} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-accent-soft)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-extrabold text-white">{index + 1}</span>
                                {attraction.name}
                              </span>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-10 text-center">
                          <MapPin className="h-8 w-8 text-blue-500" />
                          <p className="mt-3 text-sm font-extrabold text-[var(--text-primary)]">Explore this destination on a map</p>
                          <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">We don’t have saved map coordinates for this custom destination yet.</p>
                          <a
                            href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(activeItinerary.destination)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl btn-primary px-4 py-2.5 text-xs font-bold"
                          >
                            Open map search <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </section>
                  )}

                  {plannerView === 'calendar' && (
                    <section className="trip-card-static rounded-[1.75rem] p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                            <CalendarDays className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                            Trip calendar
                          </h4>
                          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Choose a day to preview its schedule</p>
                        </div>
                        <span className="rounded-full bg-[var(--bg-accent-soft)] px-3 py-1.5 text-[10px] font-bold text-[var(--text-secondary)]">
                          {activeItinerary.days.length} travel days
                        </span>
                      </div>

                      {activeItinerary.days.length > 0 ? (
                        <>
                          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                            {activeItinerary.days.map((day, dayIdx) => {
                              const tripDate = new Date(`${activeItinerary.startDate}T12:00:00`);
                              tripDate.setDate(tripDate.getDate() + dayIdx);
                              const hasDate = !Number.isNaN(tripDate.getTime());
                              return (
                                <button
                                  key={day.day}
                                  type="button"
                                  aria-pressed={selectedCalendarDay === dayIdx}
                                  onClick={() => setSelectedCalendarDay(dayIdx)}
                                  className={`rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                                    selectedCalendarDay === dayIdx
                                      ? 'border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                      : 'border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:border-blue-300'
                                  }`}
                                >
                                  <span className={`block text-[10px] font-bold uppercase tracking-wider ${selectedCalendarDay === dayIdx ? 'text-blue-100' : 'text-[var(--text-muted)]'}`}>
                                    {hasDate ? tripDate.toLocaleDateString('en-US', { weekday: 'short' }) : `Day ${day.day}`}
                                  </span>
                                  <span className="mt-1 block text-lg font-extrabold">
                                    {hasDate ? tripDate.getDate() : day.day}
                                  </span>
                                  <span className={`mt-0.5 block truncate text-[10px] font-semibold ${selectedCalendarDay === dayIdx ? 'text-blue-100' : 'text-[var(--text-secondary)]'}`}>
                                    {day.slots.length} planned stops
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {activeCalendarDay && (
                            <motion.div
                              key={activeCalendarDay.day}
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                              className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 sm:p-5"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                                    Day {activeCalendarDay.day} · {activeCalendarDay.dateLabel}
                                  </span>
                                  <h5 className="mt-1 text-base font-extrabold text-[var(--text-primary)]">{activeCalendarDay.theme}</h5>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setPlannerView('timeline')}
                                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold text-blue-700 transition-colors hover:bg-[var(--bg-accent-soft)] dark:text-sky-300"
                                >
                                  Open full timeline <ArrowUpRight className="h-3 w-3" />
                                </button>
                              </div>
                              <div className="mt-4 space-y-2">
                                {activeCalendarDay.slots.map((slot) => (
                                  <div key={slot.id} className="flex items-start gap-3 rounded-xl bg-[var(--bg-surface-elevated)] p-3">
                                    <span className="min-w-16 rounded-lg bg-[var(--bg-accent-soft)] px-2 py-1 text-center text-[10px] font-extrabold text-blue-700 dark:text-sky-300">{slot.time}</span>
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-bold text-[var(--text-primary)]">{slot.title}</div>
                                      <div className="mt-0.5 text-[10px] text-[var(--text-muted)]">{slot.location} · {slot.period}</div>
                                    </div>
                                    <span className="shrink-0 text-[10px] font-bold text-blue-600 dark:text-sky-400">
                                      {slot.estimatedCostINR === 0 ? 'Free' : formatCurrency(slot.estimatedCostINR, currency)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </>
                      ) : (
                        <p className="mt-5 rounded-2xl bg-[var(--bg-page)] p-5 text-xs text-[var(--text-secondary)]">There are no itinerary days to show yet.</p>
                      )}
                    </section>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Edit Activity Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm no-print">
          <form
            onSubmit={handleSaveEditedSlot}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                Edit Day {editingSlot.dayIdx + 1} Activity
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-accent-soft)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Period</label>
                <select
                  value={editingSlot.slot.period}
                  onChange={(e) =>
                    setEditingSlot({
                      ...editingSlot,
                      slot: { ...editingSlot.slot, period: e.target.value as ItinerarySlot['period'] },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Time</label>
                <input
                  type="text"
                  value={editingSlot.slot.time}
                  onChange={(e) =>
                    setEditingSlot({
                      ...editingSlot,
                      slot: { ...editingSlot.slot, time: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Activity Title</label>
              <input
                type="text"
                value={editingSlot.slot.title}
                onChange={(e) =>
                  setEditingSlot({
                    ...editingSlot,
                    slot: { ...editingSlot.slot, title: e.target.value },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Location</label>
                <input
                  type="text"
                  value={editingSlot.slot.location}
                  onChange={(e) =>
                    setEditingSlot({
                      ...editingSlot,
                      slot: { ...editingSlot.slot, location: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Est. Cost (INR)</label>
                <input
                  type="number"
                  min={0}
                  value={editingSlot.slot.estimatedCostINR}
                  onChange={(e) =>
                    setEditingSlot({
                      ...editingSlot,
                      slot: { ...editingSlot.slot, estimatedCostINR: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-muted)]">Description</label>
              <textarea
                rows={3}
                value={editingSlot.slot.description}
                onChange={(e) =>
                  setEditingSlot({
                    ...editingSlot,
                    slot: { ...editingSlot.slot, description: e.target.value },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-color)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl btn-primary text-xs font-bold">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Share Modal */}
      {shareModalOpen && activeItinerary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm no-print">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">Share Itinerary</h3>
              <button
                onClick={() => setShareModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[var(--bg-accent-soft)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              readOnly
              rows={9}
              value={buildShareText(activeItinerary)}
              className="w-full p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs text-[var(--text-secondary)] font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleCopyShare}
                className="px-4 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5"
              >
                {copiedShare ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedShare ? 'Copied!' : 'Copy Itinerary Text'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
