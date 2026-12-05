import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  MapPin,
  Pause,
  PlaneTakeoff,
  Play,
  Quote,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
  Zap,
  Check,
  Clock3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, TESTIMONIALS, formatCurrency } from '../data/travelData';
import { Destination } from '../types';

const HERO_HEADLINE_SUFFIXES = [
  'a Plan That Creates Lifetime Memories.',
  'a Beautiful Journey.',
];

interface HeroDestinationSlide {
  name: string;
  country: string;
  image: string;
  days: number;
  dailyBudgetINR: number;
  nextStop: string;
  tagline: string;
}

const getHeroDestination = (id: string): HeroDestinationSlide => {
  const destination = DESTINATIONS.find((item) => item.id === id);
  if (!destination) {
    throw new Error(`Homepage destination "${id}" is missing from travel data.`);
  }

  return {
    name: destination.name,
    country: destination.country,
    image: destination.image,
    days: destination.idealDays,
    dailyBudgetINR: destination.estimatedBudgetPerDayINR,
    nextStop: destination.highlights[0] || destination.name,
    tagline: destination.tagline,
  };
};

const HERO_DESTINATIONS: HeroDestinationSlide[] = [
  {
    ...getHeroDestination('bali'),
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85',
    nextStop: 'Uluwatu Temple',
  },
  getHeroDestination('kyoto'),
  getHeroDestination('santorini'),
  getHeroDestination('goa'),
  getHeroDestination('manali'),
  getHeroDestination('jaipur'),
  {
    name: 'Singapore',
    country: 'Singapore',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=85',
    days: 4,
    dailyBudgetINR: 12500,
    nextStop: 'Gardens by the Bay',
    tagline: 'A dazzling city of gardens, skyline views, and street-food favorites',
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85',
    days: 4,
    dailyBudgetINR: 16000,
    nextStop: 'Burj Khalifa',
    tagline: 'Sky-high architecture, desert adventures, and golden-hour coastlines',
  },
  {
    name: 'Vietnam',
    country: 'Vietnam',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=85',
    days: 7,
    dailyBudgetINR: 7500,
    nextStop: 'Ha Long Bay',
    tagline: 'Limestone bays, lantern-lit old towns, and unforgettable local flavors',
  },
  getHeroDestination('swiss-alps'),
];

export const HomePage: React.FC = () => {
  const {
    setActiveTab,
    setActiveSmartTool,
    launchAIPlannerWith,
    recordSearch,
    toggleWishlist,
    isInWishlist,
    currency,
    showToast,
  } = useApp();

  const [fromCity, setFromCity] = useState('Mumbai');
  const [toCity, setToCity] = useState('Bali');
  const [startDate, setStartDate] = useState('2026-12-20');
  const [endDate, setEndDate] = useState('2026-12-23');
  const [travellers, setTravellers] = useState(2);

  const [showcaseFilter, setShowcaseFilter] = useState<'Popular' | 'Trending' | 'Budget' | 'Weekend'>('Popular');
  const [activeHeadlineIndex, setActiveHeadlineIndex] = useState(0);
  const [isHeadlineRotationPaused, setIsHeadlineRotationPaused] = useState(false);
  const [typedHeadlineSuffix, setTypedHeadlineSuffix] = useState(HERO_HEADLINE_SUFFIXES[0]);
  const [isDeletingHeadlineSuffix, setIsDeletingHeadlineSuffix] = useState(false);
  const [featuredDestinationIndex, setFeaturedDestinationIndex] = useState(0);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(false);
  const [hasFoundDestination, setHasFoundDestination] = useState(false);
  const [isFindingDestination, setIsFindingDestination] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const tripSearchRef = useRef<HTMLFormElement>(null);
  const spinTimeoutRef = useRef<number | null>(null);
  const activeHeadlineSuffix = HERO_HEADLINE_SUFFIXES[activeHeadlineIndex];
  const featuredDestination = HERO_DESTINATIONS[featuredDestinationIndex];

  useEffect(
    () => () => {
      if (spinTimeoutRef.current !== null) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    },
    []
  );

  const handlePlanSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toCity.trim()) {
      showToast('Please enter a destination to start planning.', 'warning');
      return;
    }
    recordSearch({
      from: fromCity.trim() || 'Mumbai',
      to: toCity.trim(),
      startDate,
      endDate,
      travellers,
    });
    launchAIPlannerWith({
      originCity: fromCity.trim() || 'Mumbai',
      destination: toCity.trim(),
      startDate,
      endDate,
      travellers,
    });
  };

  const filteredShowcase: Destination[] = DESTINATIONS.filter((d) =>
    d.tags.includes(showcaseFilter)
  ).slice(0, 4);

  const quickDestinationPlan = (dest: Destination) => {
    recordSearch({
      from: fromCity,
      to: `${dest.name}, ${dest.country}`,
      startDate,
      endDate,
      travellers,
    });
    launchAIPlannerWith({
      originCity: fromCity,
      destination: dest.name,
      startDate,
      endDate,
      travellers,
    });
  };

  const inspireMe = () => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
    }

    const nextIndex =
      (featuredDestinationIndex +
        1 +
        Math.floor(Math.random() * (HERO_DESTINATIONS.length - 1))) %
      HERO_DESTINATIONS.length;
    const destination = HERO_DESTINATIONS[nextIndex];
    setFeaturedDestinationIndex(nextIndex);
    setToCity(destination.name);
    setHasFoundDestination(true);
    setIsFindingDestination(!prefersReducedMotion);
    showToast(`A little inspiration: ${destination.name}`, 'success');

    spinTimeoutRef.current = window.setTimeout(() => {
      setIsFindingDestination(false);
      spinTimeoutRef.current = null;
    }, prefersReducedMotion ? 0 : 1200);
  };

  const planFoundDestination = () => {
    recordSearch({
      from: fromCity.trim() || 'Mumbai',
      to: featuredDestination.name,
      startDate,
      endDate,
      travellers,
    });
    launchAIPlannerWith({
      originCity: fromCity.trim() || 'Mumbai',
      destination: featuredDestination.name,
      startDate,
      endDate,
      travellers,
    });
  };

  return (
    <div className="flex flex-col gap-16 pb-16">
      <section className="hero-universe relative isolate min-h-[calc(100svh-4rem)] overflow-hidden text-white">
        <div aria-hidden="true" className="hero-stars absolute inset-0" />
        <div aria-hidden="true" className="hero-aurora hero-aurora-one absolute" />
        <div aria-hidden="true" className="hero-aurora hero-aurora-two absolute" />

        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col items-center px-4 pb-5 pt-9 text-center sm:px-6 sm:pt-12 lg:px-8">
          <div className="relative z-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-200 shadow-lg backdrop-blur-md sm:text-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" />
              The world is waiting
            </span>
            <h1 className="mt-4 text-4xl font-black tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
              Spin your <span className="bg-gradient-to-r from-sky-200 via-cyan-300 to-blue-400 bg-clip-text text-transparent">next trip</span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300 sm:text-base">
              Can&apos;t decide? Let the world surprise you.
            </p>
          </div>

          <div className="hero-earth-stage relative flex min-h-[min(68vh,660px)] w-full flex-1 items-center justify-center">
            <div aria-hidden="true" className="hero-earth-orbit absolute" />
            <div aria-hidden="true" className="hero-earth-orbit hero-earth-orbit-secondary absolute" />
            <motion.div
              aria-label="A rotating view of Earth"
              role="img"
              className="hero-earth-globe relative z-10 shrink-0"
              data-spinning={isFindingDestination}
              animate={prefersReducedMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div aria-hidden="true" className="hero-earth-map absolute inset-0" />
            </motion.div>

            <div className="absolute left-1/2 top-1/2 z-20 flex w-full -translate-x-1/2 -translate-y-1/2 flex-col items-center px-4">
              <button
                type="button"
                onClick={inspireMe}
                disabled={isFindingDestination}
                aria-live="polite"
                className="group flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-slate-900 shadow-[0_12px_42px_-10px_rgba(56,189,248,.7)] transition-all duration-300 hover:-translate-y-1 hover:scale-[1.04] hover:shadow-[0_18px_52px_-10px_rgba(56,189,248,.9)] active:scale-[0.98] disabled:cursor-wait disabled:hover:translate-y-0 disabled:hover:scale-100 sm:px-9 sm:text-base"
              >
                <Sparkles className={`h-4 w-4 text-sky-600 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-125 ${isFindingDestination ? 'animate-spin' : ''}`} />
                <span>{isFindingDestination ? 'Finding your next escape...' : hasFoundDestination ? 'Spin again' : 'Find My Destination'}</span>
                <ArrowRight className="h-4 w-4 text-slate-500 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <AnimatePresence initial={false}>
                {hasFoundDestination && !isFindingDestination && (
                  <motion.button
                    key={`plan-found-${featuredDestination.name}`}
                    type="button"
                    onClick={planFoundDestination}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                    className="mt-2 flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/45 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-white/15"
                  >
                    Plan a trip to {featuredDestination.name}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>
              <button
                type="button"
                onClick={() =>
                  tripSearchRef.current?.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: 'center',
                  })
                }
                className="mt-3 rounded-full px-4 py-1.5 text-xs font-medium text-white/80 underline decoration-white/35 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                Customize filters
              </button>
              <p aria-live="polite" className="mt-3 rounded-full border border-white/10 bg-slate-950/25 px-3 py-1 text-[10px] font-semibold tracking-wide text-sky-100/80 backdrop-blur-sm">
                Current pick · {featuredDestination.name}, {featuredDestination.country}
              </p>
            </div>
          </div>

          <p className="relative z-20 mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            <Compass className="h-3.5 w-3.5 text-sky-300" />
            Your next story starts anywhere
          </p>
        </div>
      </section>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden isolate">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="hidden">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-blue-100 text-blue-700 text-xs font-semibold mb-5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>For the moments you’ll remember forever</span>
              </div>

            <h1
                aria-label={`Your Trip Deserves ${activeHeadlineSuffix}`}
                className="min-h-[4em] text-[clamp(2.2rem,4.4vw,4.1rem)] font-black leading-[1.02] tracking-[-0.045em] text-slate-950 lg:min-h-[3em]"
            >
                <span className="block">Your Trip Deserves</span>
                <span className="mt-1 block min-h-[2.05em] bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 bg-clip-text font-black tracking-[-0.045em] text-transparent">
                  {prefersReducedMotion ? activeHeadlineSuffix : typedHeadlineSuffix}
                  {!prefersReducedMotion && (
                    <span className="typewriter-caret ml-1 inline-block h-[0.82em] w-[3px] translate-y-[0.04em] rounded-full bg-blue-500" />
                  )}
                </span>
              </h1>

              <div className="-mt-2 mb-4 flex items-center gap-2" aria-label="Headline controls">
                {HERO_HEADLINE_SUFFIXES.map((suffix, index) => (
                  <button
                    key={suffix}
                    type="button"
                    onClick={() => {
                      setActiveHeadlineIndex(index);
                      setTypedHeadlineSuffix(prefersReducedMotion ? suffix : '');
                      setIsDeletingHeadlineSuffix(false);
                    }}
                    aria-label={`Show headline ${index + 1} of ${HERO_HEADLINE_SUFFIXES.length}`}
                    aria-pressed={activeHeadlineIndex === index}
                    className={`h-1.5 rounded-full transition-all hover:scale-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                      activeHeadlineIndex === index ? 'w-8 bg-blue-600' : 'w-2 bg-blue-200 hover:bg-blue-300'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setIsHeadlineRotationPaused((paused) => !paused)}
                  aria-label={
                    prefersReducedMotion
                      ? 'Automatic headline rotation disabled by reduced motion settings'
                      : isHeadlineRotationPaused
                        ? 'Resume rotating headlines'
                        : 'Pause rotating headlines'
                  }
                  title={
                    prefersReducedMotion
                      ? 'Automatic headline rotation disabled by reduced motion settings'
                      : isHeadlineRotationPaused
                        ? 'Resume headlines'
                        : 'Pause headlines'
                  }
                  disabled={Boolean(prefersReducedMotion)}
                  className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-blue-600 transition hover:scale-110 hover:bg-blue-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isHeadlineRotationPaused || prefersReducedMotion ? (
                    <Play className="h-3.5 w-3.5" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" />
                  )}
                </button>
                <span className="ml-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-500/80">
                  Made for your next chapter
                </span>
              </div>

            <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                From the first spark of inspiration to the stories you’ll share for years, plan a journey that feels unmistakably yours.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setActiveTab('ai-planner')}
                  className="hero-cta group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-blue-600/25 transition-all hover:from-blue-700 hover:to-sky-600"
                >
                  <span className="hero-cta-sheen" aria-hidden="true" />
                  <Sparkles className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">Plan my trip</span>
                  <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => setActiveTab('explore')}
                  className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-white/80 px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:border-blue-200 hover:bg-white hover:shadow-lg"
                >
                  <Compass className="w-4 h-4 text-blue-600" />
                  <span>Explore places</span>
                </button>
                <button
                  type="button"
                  onClick={inspireMe}
                  className="group flex items-center gap-2 rounded-2xl border border-blue-100/80 bg-white/55 px-4 py-3.5 text-sm font-bold text-blue-700 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-white hover:shadow-lg active:scale-[0.98]"
                >
                  <Shuffle className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
                  <span>Surprise me</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-600">
                {['Personalized day by day', 'No fake live fares', 'Save & export trips'].map((item) => (
                  <span key={item} className="group flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-blue-200 bg-blue-100 transition-all duration-300 group-hover:scale-110 group-hover:border-blue-300 group-hover:bg-blue-200">
                      <Check className="w-3 h-3 text-blue-600" />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="hero-spotlight relative mx-auto min-h-[350px] w-full max-w-[390px] lg:min-h-[390px] lg:max-w-none"
              aria-label="Featured destination slideshow"
              initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: 'easeOut' }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 390 390"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="flight-route-gradient" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity=".25" />
                    <stop offset="55%" stopColor="#2563eb" stopOpacity=".65" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity=".25" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 14 100 C 80 42, 128 42, 184 68 S 280 102, 368 92"
                  fill="none"
                  stroke="url(#flight-route-gradient)"
                  strokeWidth="1.5"
                  strokeDasharray="3 8"
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: prefersReducedMotion ? 0.3 : 0.65 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 1.8, delay: 0.35, ease: 'easeOut' }}
                />
                <motion.circle
                  cx="14"
                  cy="100"
                  r="4"
                  fill="#38bdf8"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1, 1.45, 1], opacity: [0.85, 0.35, 0.85] }
                  }
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <circle cx="368" cy="82" r="4" fill="#2563eb" />
                <motion.g
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 0.9 }
                      : {
                          opacity: 0.9,
                          x: [14, 80, 184, 280, 368],
                          y: [100, 42, 68, 102, 92],
                          rotate: [-35, 0, 25, -5, -8],
                        }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 7,
                    repeat: prefersReducedMotion ? 0 : Infinity,
                    ease: 'easeInOut',
                    repeatDelay: 0.8,
                  }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  <path
                    d="M -7 0 L 4 0 L 10 5 L 12 5 L 8 0 L 12 -5 L 10 -5 L 4 -1 L -7 -1 Z"
                    fill="white"
                    stroke="#2563eb"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                </motion.g>
              </svg>
              <div
                aria-hidden="true"
                className="hero-spotlight-glow absolute inset-x-5 top-6 mx-auto h-[280px] w-[82%] max-w-[300px] rounded-[36px] bg-gradient-to-br from-sky-300/70 via-blue-400/40 to-indigo-500/50 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-3 mx-auto h-[285px] w-full max-w-[330px] rotate-[5deg] rounded-[28px] border border-white/80 bg-gradient-to-br from-sky-100 to-blue-200/80 shadow-xl lg:right-8 lg:left-auto lg:mx-0"
              />
              <div
                className="hero-spotlight-card group absolute inset-x-0 top-0 mx-auto w-full max-w-[330px] overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_30px_80px_-20px_rgba(37,99,235,.24)] transition-[transform,box-shadow,border-color] duration-500 hover:border-blue-200 hover:shadow-[0_38px_90px_-22px_rgba(37,99,235,.36)] lg:right-8 lg:left-auto lg:mx-0"
              >
                <div className="relative h-[230px] overflow-hidden">
                  <AnimatePresence initial={false} mode="sync">
                    <motion.img
                      key={featuredDestination.name}
                      src={featuredDestination.image}
                      alt={`${featuredDestination.name}, ${featuredDestination.country}`}
                      className="absolute inset-0 h-full w-full object-cover"
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1.02, x: -8 }}
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.1 }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : {
                              opacity: 0,
                              scale: 1.06,
                              transition: {
                                opacity: { duration: 0.65 },
                                scale: { duration: 0.65, ease: 'linear' },
                                x: { duration: 0.65, ease: 'linear' },
                              },
                            }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              opacity: { duration: 0.65 },
                              scale: { duration: 4.5, ease: 'linear' },
                              x: { duration: 4.5, ease: 'linear' },
                            }
                      }
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-300/10 via-transparent to-slate-950/10 transition-colors duration-500 group-hover:from-sky-300/20" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black tracking-wide text-slate-900 shadow">
                      DESTINATION SPOTLIGHT
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setFeaturedDestinationIndex(
                            (index) => (index - 1 + HERO_DESTINATIONS.length) % HERO_DESTINATIONS.length
                          )
                        }
                        aria-label="Previous destination"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition duration-200 hover:scale-110 hover:bg-white active:scale-95"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSlideshowPlaying((playing) => !playing)}
                        aria-label={
                          prefersReducedMotion
                            ? 'Automatic slideshow disabled by reduced motion settings'
                            : isSlideshowPlaying
                              ? 'Pause destination slideshow'
                              : 'Play destination slideshow'
                        }
                        title={
                          prefersReducedMotion
                            ? 'Automatic slideshow disabled by reduced motion settings'
                            : isSlideshowPlaying
                              ? 'Pause slideshow'
                              : 'Play slideshow'
                        }
                        disabled={Boolean(prefersReducedMotion)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition duration-200 hover:scale-110 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSlideshowPlaying && !prefersReducedMotion ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFeaturedDestinationIndex((index) => (index + 1) % HERO_DESTINATIONS.length)
                        }
                        aria-label="Next destination"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition duration-200 hover:scale-110 hover:bg-white active:scale-95"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <p className="text-[11px] font-bold text-sky-200">
                      {featuredDestination.country} · {featuredDestination.days} days
                    </p>
                    <h2 className="text-3xl font-black tracking-tight">{featuredDestination.name}</h2>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-white/85">
                      {featuredDestination.tagline}
                    </p>
                  </div>
                  <motion.div
                    key={`slide-progress-${featuredDestinationIndex}`}
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-white shadow-[0_0_12px_rgba(125,211,252,.8)]"
                    initial={{ width: '0%' }}
                    animate={{ width: isSlideshowPlaying && !prefersReducedMotion ? '100%' : '0%' }}
                    transition={{ duration: 4.5, ease: 'linear' }}
                  />
                </div>
                <div className="p-5 bg-white text-slate-900">
                  <div className="grid grid-cols-3 divide-x divide-slate-100">
                    <div className="pr-3">
                      <Calendar className="w-4 h-4 text-blue-500 mb-1.5" />
                      <p className="text-[10px] text-slate-500">Duration</p>
                      <p className="mt-0.5 text-xs font-bold">{featuredDestination.days} days</p>
                    </div>
                    <div className="px-3">
                      <Users className="w-4 h-4 text-blue-500 mb-1.5" />
                      <p className="text-[10px] text-slate-500">Group</p>
                      <p className="text-xs font-bold mt-0.5">2 people</p>
                    </div>
                    <div className="pl-3">
                      <Wallet className="w-4 h-4 text-blue-500 mb-1.5" />
                      <p className="text-[10px] text-slate-500">Daily</p>
                      <p className="mt-0.5 text-xs font-bold">
                        {formatCurrency(featuredDestination.dailyBudgetINR, currency)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <motion.div
                className="absolute bottom-8 left-0 hidden w-[220px] -rotate-3 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-[0_18px_45px_-18px_rgba(15,23,42,.35)] backdrop-blur-xl transition-transform duration-300 hover:rotate-0 lg:block"
                animate={prefersReducedMotion ? undefined : { y: [0, 7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Clock3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Next stop</p>
                    <p className="text-sm font-extrabold text-slate-900">{featuredDestination.nextStop}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Trip Search */}
          <form
            ref={tripSearchRef}
            id="trip-search-form"
            onSubmit={handlePlanSearch}
            className="mt-10 lg:mt-12 p-3 sm:p-4 rounded-[24px] bg-white/95 backdrop-blur-xl border border-blue-100 shadow-[0_24px_70px_-24px_rgba(37,99,235,.25)]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.15fr_.8fr_auto] gap-2 sm:gap-3 items-end">
              <div className="px-1 sm:px-2 py-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Departure City
                </label>
                <div className="relative">
                  <PlaneTakeoff className="w-4 h-4 text-blue-600 dark:text-sky-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fromCity}
                    onChange={(e) => setFromCity(e.target.value)}
                    placeholder="e.g. Mumbai"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Destination
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    placeholder="Bali, Kyoto, Goa..."
                    list="tripwise-dest-list"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                  <datalist id="tripwise-dest-list">
                    {DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.name} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="sm:col-span-2 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Travellers
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-blue-600 dark:text-sky-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={travellers}
                    onChange={(e) => setTravellers(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Traveller' : 'Travellers'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[46px] px-5 rounded-2xl btn-primary text-sm font-black flex items-center justify-center gap-2 sm:mt-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build AI Trip</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <section
        aria-label="Destination inspiration"
        className="relative -mt-16 w-full min-w-0 overflow-hidden border-y border-blue-100 bg-white py-4"
      >
        <div className="destination-marquee">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center gap-3 px-2"
              aria-hidden={copy === 1}
            >
              {DESTINATIONS.slice(0, 12).map((destination) => (
                <button
                  key={`${copy}-${destination.id}`}
                  onClick={() => quickDestinationPlan(destination)}
                  tabIndex={copy === 1 ? -1 : undefined}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-blue-100 bg-blue-50/70 px-4 py-2 text-xs font-bold text-slate-700 transition-all duration-300 hover:scale-[1.04] hover:border-blue-300 hover:bg-blue-100 hover:shadow-md"
                >
                  <MapPin className="h-3.5 w-3.5 text-blue-500" />
                  {destination.name}
                  <span className="text-slate-400">{destination.country}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* CURATED SHOWCASE: POPULAR, TRENDING, BUDGET & WEEKEND GETAWAYS */}
      <motion.section
        className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <div className="flex min-w-0 flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              Curated Discovery
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1">
              Discover Your Next Escape
            </h2>
          </div>

          <div className="flex min-w-0 max-w-full items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {(
              [
                { id: 'Popular', label: 'Popular Destinations' },
                { id: 'Trending', label: 'Trending Places' },
                { id: 'Budget', label: 'Budget Trips' },
                { id: 'Weekend', label: 'Weekend Getaways' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setShowcaseFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 hover:scale-[1.03] active:scale-95 ${
                  showcaseFilter === tab.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)] hover:border-blue-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredShowcase.map((dest) => {
            const wished = isInWishlist(`${dest.name}, ${dest.country}`);
            return (
              <motion.div
                key={dest.id}
                className="trip-card rounded-3xl overflow-hidden flex flex-col justify-between group"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : (filteredShowcase.indexOf(dest) % 4) * 0.08 }}
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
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
                      aria-label={`Save ${dest.name} to wishlist`}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-colors ${
                        wished
                          ? 'bg-rose-500 text-white border-rose-400'
                          : 'bg-slate-950/50 text-white border-white/25 hover:bg-blue-600'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
                    </button>
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <h3 className="font-extrabold text-lg leading-tight">{dest.name}</h3>
                        <p className="text-[11px] text-blue-100">{dest.country}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {dest.rating}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {dest.tagline}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1">
                      <span>Best: <strong className="text-[var(--text-primary)]">{dest.bestTime}</strong></span>
                      <span>
                        ~<strong className="text-blue-600 dark:text-sky-400">{formatCurrency(dest.estimatedBudgetPerDayINR, currency)}</strong>/day
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex gap-2">
                  <button
                    onClick={() => quickDestinationPlan(dest)}
                    className="flex-1 py-2 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Plan Trip</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('explore')}
                    className="px-3 py-2 rounded-xl border border-[var(--border-color)] hover:border-blue-500 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Details
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

      </motion.section>

      {/* QUICK PLATFORM HUB */}
      <motion.section
        className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <div className="rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-blue-50 via-white to-sky-100 text-slate-900 shadow-xl shadow-blue-900/5 border border-blue-100 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-sky-300/30 blur-3xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                Complete Travel OS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Everything from AI itineraries to official bookings.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Jump seamlessly between stays, transport partners, route maps, weather previews, and smart checklists.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'AI Chatbot', desc: 'Day-wise itineraries', icon: Sparkles, action: () => setActiveTab('ai-planner') },
                { label: 'Stay Booking', desc: '6+ partner platforms', icon: BedDouble, action: () => setActiveTab('stays') },
                { label: 'Transport', desc: 'Flights, Trains, Buses', icon: PlaneTakeoff, action: () => setActiveTab('transport') },
                { label: 'Budget Planner', desc: 'Expense breakdown', icon: Wallet, action: () => { setActiveSmartTool('budget'); setActiveTab('smart-tools'); } },
                { label: 'Route Map', desc: 'Interactive Leaflet', icon: MapPin, action: () => { setActiveSmartTool('map'); setActiveTab('smart-tools'); } },
                { label: 'My Trips', desc: 'Countdown & timeline', icon: Compass, action: () => setActiveTab('my-trips') },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="p-4 rounded-2xl bg-white/80 hover:bg-white backdrop-blur-md border border-blue-100 text-left transition-all group shadow-sm hover:-translate-y-1 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                  >
                    <Icon className="w-5 h-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="text-sm font-bold">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.section>

      {/* WHY TRIPWISE */}
      <motion.section
        className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
            Why TripWise
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1">
            Built for Effortless, Transparent Planning
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            No cluttered spreadsheets, no misleading prices—just smart automation and trustworthy travel tools.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Zap,
              title: 'Conversational AI Itineraries',
              desc: 'Tell TripWise your dates, budget, food style, and pace. Edit, regenerate, save, or export a print-ready PDF in one click.',
            },
            {
              icon: ShieldCheck,
              title: 'Honest Partner Integrations',
              desc: 'Direct deep-links to MakeMyTrip, Airbnb, Booking.com, Skyscanner, IRCTC, RedBus, and Uber—never fake live fares.',
            },
            {
              icon: Compass,
              title: 'All-In-One Smart Suite',
              desc: 'Interactive route maps, currency converter, weather forecast, AI packing lists, document checklists, and emergency SOS contacts.',
            },
          ].map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                className="trip-card group rounded-3xl p-6 space-y-3"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.1,
                }}
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-sky-400 flex items-center justify-center transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">{feat.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>

      </motion.section>

      {/* TESTIMONIALS */}
      <motion.section
        className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              Loved by Explorers
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] mt-1">
              Real Stories from TripWise Travellers
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, index) => (
            <motion.div
              key={t.name}
              className="trip-card rounded-3xl p-6 flex flex-col justify-between space-y-4"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.45,
                delay: prefersReducedMotion ? 0 : index * 0.1,
              }}
            >
              <div className="space-y-3">
                <Quote className="w-6 h-6 text-blue-500/40" />
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-sky-400 text-white text-xs font-bold flex items-center justify-center">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">{t.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{t.role}</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300">
                  {t.trip}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
};
