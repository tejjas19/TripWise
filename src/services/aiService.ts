import { DESTINATIONS, STAYS } from '../data/travelData';
import { Itinerary, ItineraryDay, ItinerarySlot } from '../types';

export interface ItineraryPromptInput {
  originCity: string;
  destination: string;
  startDate: string;
  endDate: string;
  travellers: number;
  budgetTier: 'Budget' | 'Mid-Range' | 'Luxury';
  travelStyle: string;
  foodPreference: string;
  transportMode: string;
  interests: string[];
}

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const AI_PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '';

function calcDayCount(startDate: string, endDate: string): number {
  const s = new Date(startDate);
  const e = new Date(endDate);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 3;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(7, diff));
}

function formatDayLabel(startDate: string, offset: number): string {
  const d = new Date(startDate);
  if (Number.isNaN(d.getTime())) return `Day ${offset + 1}`;
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function budgetMultiplier(tier: ItineraryPromptInput['budgetTier']): number {
  if (tier === 'Budget') return 0.65;
  if (tier === 'Luxury') return 2.1;
  return 1.0;
}

function getSeasonalPackingTips(input: ItineraryPromptInput, matchedDest: (typeof DESTINATIONS)[number] | undefined): string[] {
  const startMonth = new Date(input.startDate).getMonth() + 1;
  const isWinterMonth = startMonth === 11 || startMonth === 12 || startMonth <= 3;
  const isMountainTrip =
    matchedDest?.categories.includes('Mountains') ||
    matchedDest?.categories.includes('Adventure') ||
    /\b(manali|shimla|kasol|sissu|jibhi|tirthan|ladakh|kashmir|sikkim|darjeeling|ooty|munnar)\b/i.test(input.destination);
  const isColdTrip = isWinterMonth && (isMountainTrip || (matchedDest?.weather.tempC ?? 24) <= 15);
  const isHotTrip = (matchedDest?.weather.tempC ?? 24) >= 28 && (!isWinterMonth || !isMountainTrip);

  if (isColdTrip) {
    return [
      'Thermal innerwear and moisture-wicking base layers',
      'Insulated waterproof jacket, fleece/sweater, woollen cap and gloves',
      'Warm socks, sturdy waterproof shoes and a neck warmer',
      'Lip balm, moisturizer and sunscreen for cold, dry or snowy weather',
    ];
  }

  if (isHotTrip) {
    return [
      'Light, breathable cotton or linen clothing for daytime heat',
      'Wide-brim hat, UV sunglasses and broad-spectrum SPF 50+ sunscreen',
      'Reusable insulated water bottle and electrolytes',
      'Comfortable sandals plus walking shoes for sightseeing',
    ];
  }

  return [
    'Light clothes with one warm evening layer',
    'Comfortable walking shoes and weather-appropriate outerwear',
    'Sunscreen, toiletries and a compact umbrella or rain jacket',
    'Charger, power bank and essential medication',
  ];
}

export function buildFallbackItinerary(input: ItineraryPromptInput, variation = 0): Itinerary {
  const daysCount = calcDayCount(input.startDate, input.endDate);
  const mult = budgetMultiplier(input.budgetTier);

  const matchedDest = DESTINATIONS.find(
    (d) =>
      d.name.toLowerCase().includes(input.destination.toLowerCase()) ||
      input.destination.toLowerCase().includes(d.name.toLowerCase()) ||
      d.country.toLowerCase() === input.destination.toLowerCase()
  );

  const matchedStay = matchedDest
    ? STAYS.find((s) => s.destinationId === matchedDest.id)
    : undefined;
  const packingTips = getSeasonalPackingTips(input, matchedDest);

  const baseDailyCost = matchedDest ? matchedDest.estimatedBudgetPerDayINR : 4500;
  const destLabel = matchedDest ? `${matchedDest.name}, ${matchedDest.country}` : input.destination;
  const attractions = matchedDest?.attractions || [];
  const restaurants = matchedDest?.topRestaurants || [];
  const highlights = matchedDest?.highlights || [
    `${input.destination} Old Town Walk`,
    `${input.destination} Scenic Viewpoint`,
    `${input.destination} Cultural Museum`,
    `${input.destination} Local Market`,
  ];

  const interestsLabel = input.interests.length > 0 ? input.interests.join(', ') : 'Sightseeing & Local Culture';
  const foodTag = input.foodPreference || 'Local Cuisine';

  const dayThemes = [
    'Arrival, Orientation & Sunset Landmarks',
    'Signature Heritage & Iconic Attractions',
    'Local Flavours, Hidden Gems & Markets',
    'Nature Escapes & Scenic Excursions',
    'Leisurely Exploration & Farewell Dining',
    'Deep-Dive Cultural Trails',
    'Final Morning Stroll & Departure',
  ];

  // Build a non-repeating pool of unique sightseeing stops combining attractions and highlights
  const cityShort = destLabel.split(',')[0];
  const stopPool = [
    ...attractions.map((a) => ({
      title: a.name,
      description: a.description,
      cost: a.estimatedCostINR,
    })),
    ...highlights
      .filter((h) => !attractions.some((a) => a.name.toLowerCase().includes(h.toLowerCase())))
      .map((h) => ({
        title: h,
        description: `Curated ${input.travelStyle} experience around ${h} tailored for ${interestsLabel}.`,
        cost: 450,
      })),
    {
      title: `${cityShort} Artisan Markets & Café Walk`,
      description: `Browse local crafts, boutique cafés, and historic lanes at a relaxed pace.`,
      cost: 550,
    },
    {
      title: `${cityShort} Scenic Viewpoint & Heritage Trail`,
      description: `Capture golden-light panoramas and explore neighborhood architecture.`,
      cost: 350,
    },
  ];

  const days: ItineraryDay[] = Array.from({ length: daysCount }, (_, idx) => {
    const morningStop = stopPool[(idx * 2 + variation) % stopPool.length];
    const afternoonStop = stopPool[(idx * 2 + 1 + variation) % stopPool.length];
    const restaurant = restaurants[(idx + variation) % Math.max(1, restaurants.length)];

    const morningCost = Math.round((morningStop?.cost ?? 500) * mult) * input.travellers;
    const lunchCost = Math.round(750 * mult) * input.travellers;
    const afternoonCost = Math.round((afternoonStop?.cost ?? 650) * mult) * input.travellers;
    const dinnerCost = Math.round(1100 * mult) * input.travellers;

    const slots: ItinerarySlot[] = [
      {
        id: `d${idx + 1}-m`,
        period: 'Morning',
        time: idx === 0 ? '09:30 AM' : '08:30 AM',
        title:
          idx === 0
            ? `Arrive in ${cityShort} & Morning Orientation`
            : morningStop.title,
        type: idx === 0 ? 'Experience' : 'Attraction',
        location: `${cityShort} Central Zone`,
        description:
          idx === 0
            ? `Settle into your stay after arriving via ${input.transportMode}, enjoy a fresh local breakfast (${foodTag}), and stroll around the historic center.`
            : morningStop.description,
        estimatedCostINR: morningCost,
        travelTime: idx === 0 ? `From ${input.originCity}` : '20 mins local transit',
      },
      {
        id: `d${idx + 1}-a1`,
        period: 'Afternoon',
        time: '01:00 PM',
        title: restaurant ? `Lunch at ${restaurant.name}` : `${foodTag} Lunch Experience`,
        type: 'Restaurant',
        location: cityShort,
        description: restaurant
          ? `Savour ${restaurant.cuisine} (${restaurant.mustTry}) — curated with ${foodTag} options in mind.`
          : `Enjoy regional specialties crafted to match your ${foodTag} preference.`,
        estimatedCostINR: lunchCost,
        travelTime: '10 mins walk',
      },
      {
        id: `d${idx + 1}-a2`,
        period: 'Afternoon',
        time: '03:00 PM',
        title: afternoonStop.title,
        type: 'Attraction',
        location: cityShort,
        description: afternoonStop.description,
        estimatedCostINR: afternoonCost,
        travelTime: '15–25 mins cab/metro',
      },
      {
        id: `d${idx + 1}-e`,
        period: 'Evening',
        time: '06:30 PM',
        title:
          idx === daysCount - 1
            ? `Sunset Souvenirs & Farewell Dinner`
            : `Golden Hour Viewpoint & Evening Dining`,
        type: 'Restaurant',
        location: `${cityShort} Waterfront / Ridge`,
        description: `Catch the sunset panorama followed by a relaxed dinner (${foodTag}) and evening stroll through lively local lanes.`,
        estimatedCostINR: dinnerCost,
        travelTime: '15 mins transit',
      },
    ];

    const dailyBudgetINR = slots.reduce((sum, s) => sum + s.estimatedCostINR, 0);

    return {
      day: idx + 1,
      dateLabel: formatDayLabel(input.startDate, idx),
      theme: dayThemes[idx % dayThemes.length],
      slots,
      dailyBudgetINR,
    };
  });

  const stayPerNightINR = matchedStay
    ? Math.round(matchedStay.pricePerNightINR * (input.budgetTier === 'Budget' ? 0.45 : input.budgetTier === 'Luxury' ? 1.35 : 0.75))
    : Math.round(baseDailyCost * 0.85 * mult);

  const roundTripPerPersonINR =
    input.transportMode === 'Flight'
      ? Math.round(7800 * mult)
      : input.transportMode === 'Train'
      ? Math.round(2400 * mult)
      : input.transportMode === 'Bus'
      ? Math.round(1600 * mult)
      : Math.round(3500 * mult);

  const activitiesSum = days.reduce((s, d) => s + d.dailyBudgetINR, 0);
  const nights = Math.max(1, daysCount - 1);
  const totalEstimatedCostINR =
    activitiesSum + stayPerNightINR * nights + roundTripPerPersonINR * input.travellers;

  return {
    id: `itin-${Date.now()}-${variation}`,
    title: `${daysCount}-Day ${input.budgetTier} ${destLabel.split(',')[0]} Escape`,
    originCity: input.originCity,
    destination: destLabel,
    startDate: input.startDate,
    endDate: input.endDate,
    travellers: input.travellers,
    budgetTier: input.budgetTier,
    travelStyle: input.travelStyle,
    foodPreference: foodTag,
    transportMode: input.transportMode,
    interests: input.interests,
    packingTips,
    hotelSuggestion: {
      name: matchedStay?.name || `TripWise Selected ${input.budgetTier} Stay in ${destLabel.split(',')[0]}`,
      type: matchedStay?.type || (input.budgetTier === 'Budget' ? 'Hostel' : input.budgetTier === 'Luxury' ? 'Resort' : 'Hotel'),
      estimatedPerNightINR: stayPerNightINR,
      reason: matchedStay
        ? `Centrally placed in ${matchedStay.location} with ${matchedStay.amenities.slice(0, 3).join(', ')}.`
        : `High-rated accommodation near transit hubs and major sights.`,
    },
    transportRecommendation: {
      mode: input.transportMode,
      summary: `Recommended ${input.transportMode} route from ${input.originCity} to ${destLabel.split(',')[0]} with early morning departure to maximize Day 1.`,
      estimatedRoundTripINR: roundTripPerPersonINR * input.travellers,
    },
    days,
    totalEstimatedCostINR,
    createdAt: new Date().toISOString(),
  };
}

export async function generateAIItinerary(
  input: ItineraryPromptInput,
  variation = 0
): Promise<{ itinerary: Itinerary; source: 'ai-api' | 'smart-engine' }> {
  // Prefer backend proxy if configured (keeps API keys server-side)
  if (AI_PROXY_URL) {
    try {
      const res = await fetch(AI_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'generate_itinerary', input }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.itinerary?.days?.length) {
          return { itinerary: data.itinerary, source: 'ai-api' };
        }
      }
    } catch {
      // Fall back gracefully
    }
  }

  // Optional direct Gemini endpoint for local demo environments
  if (GEMINI_API_KEY) {
    try {
      const daysCount = calcDayCount(input.startDate, input.endDate);
      const matchedDest = DESTINATIONS.find(
        (d) =>
          d.name.toLowerCase().includes(input.destination.toLowerCase()) ||
          input.destination.toLowerCase().includes(d.name.toLowerCase())
      );
      const seasonalTips = getSeasonalPackingTips(input, matchedDest);
      const prompt = `Return ONLY valid JSON (no markdown fences) matching this shape for a ${daysCount}-day trip from ${input.originCity} to ${input.destination} for ${input.travellers} travellers (${input.budgetTier} budget, ${input.travelStyle} style, food: ${input.foodPreference}, transport: ${input.transportMode}, interests: ${input.interests.join(', ')}), travelling from ${input.startDate} to ${input.endDate}.
Weather and clothing rules: infer the actual destination climate for these exact travel dates. Never suggest linen or breathable cotton as primary clothing for cold, snow, or winter mountain destinations. For winter/alpine trips recommend thermal base layers, fleece, insulated waterproof jackets, warm socks, woollen cap, gloves and waterproof shoes. For hot destinations recommend genuinely breathable/light clothing. Keep seasonal tips destination-specific and realistic.
{"title":string,"packingTips":string[],"hotelSuggestion":{"name":string,"type":string,"estimatedPerNightINR":number,"reason":string},"transportRecommendation":{"mode":string,"summary":string,"estimatedRoundTripINR":number},"days":[{"day":number,"dateLabel":string,"theme":string,"dailyBudgetINR":number,"slots":[{"id":string,"period":"Morning"|"Afternoon"|"Evening","time":string,"title":string,"type":"Attraction"|"Restaurant"|"Transport"|"Experience","location":string,"description":string,"estimatedCostINR":number,"travelTime":string}]}]}
Use this seasonal baseline but refine it for the exact destination and dates: ${seasonalTips.join('; ')}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7 },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const rawText: string = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = rawText.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed?.days) && parsed.days.length > 0) {
          const fallback = buildFallbackItinerary(input, variation);
          const days: ItineraryDay[] = parsed.days;
          const total =
            days.reduce((s, d) => s + (d.dailyBudgetINR || 0), 0) +
            (parsed.hotelSuggestion?.estimatedPerNightINR || fallback.hotelSuggestion.estimatedPerNightINR) *
              Math.max(1, days.length - 1) +
            (parsed.transportRecommendation?.estimatedRoundTripINR || fallback.transportRecommendation.estimatedRoundTripINR);
          return {
            itinerary: {
              ...fallback,
              title: parsed.title || fallback.title,
              hotelSuggestion: parsed.hotelSuggestion || fallback.hotelSuggestion,
              transportRecommendation: parsed.transportRecommendation || fallback.transportRecommendation,
              days,
              packingTips: Array.isArray(parsed.packingTips) && parsed.packingTips.length
                ? parsed.packingTips
                : fallback.packingTips,
              totalEstimatedCostINR: total,
            },
            source: 'ai-api',
          };
        }
      }
    } catch {
      // Fall back to curated smart engine
    }
  }

  return {
    itinerary: buildFallbackItinerary(input, variation),
    source: 'smart-engine',
  };
}

export async function askQuickAssistant(question: string, contextDestination?: string): Promise<string> {
  const q = question.trim().toLowerCase();

  if (AI_PROXY_URL) {
    try {
      const res = await fetch(AI_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'quick_chat', question, contextDestination }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) return data.reply;
      }
    } catch {
      // Continue to smart response
    }
  }

  const dest = DESTINATIONS.find((d) => q.includes(d.name.toLowerCase()) || q.includes(d.country.toLowerCase()))
    || DESTINATIONS.find(
      (d) => d.name.toLowerCase() === contextDestination?.split(',')[0].trim().toLowerCase()
    );

  if (/^(hi|hello|hey|namaste)\b/.test(q)) {
    return 'Hi! I can help with destination ideas, local food, seasonal weather, packing, safety, and realistic daily budgets. Where are you thinking of going?';
  }

  if (q.includes('weather') || q.includes('temperature') || q.includes('climate')) {
    if (dest) {
      return `TripWise planning snapshot for ${dest.name}: expect ${dest.weather.condition.toLowerCase()} conditions around ${dest.weather.tempC}°C. ${dest.weather.packingAdvice} This is a seasonal guide, not a live forecast.`;
    }
    return 'Which destination and travel dates should I check? I can share a seasonal planning snapshot and packing tips.';
  }

  if (
    q.includes('food') ||
    q.includes('restaurant') ||
    q.includes('eat') ||
    q.includes('cafe') ||
    q.includes('vegetarian') ||
    q.includes('vegan')
  ) {
    if (dest && dest.topRestaurants.length > 0) {
      const picks = dest.topRestaurants
        .slice(0, 3)
        .map((restaurant) => `${restaurant.name} (${restaurant.cuisine}; try ${restaurant.mustTry})`);
      if (q.includes('vegetarian') || q.includes('vegan')) {
        return `For vegetarian or vegan food in ${dest.name}, ask each venue about ingredients and preparation, since menus vary. Popular spots to check include ${picks.join('; ')}—confirm dietary options directly before you go.`;
      }
      return `For local food in ${dest.name}, try ${picks.join('; ')}. Tell me if you prefer vegetarian, vegan, or street food and I can narrow it down.`;
    }
    return 'Tell me the destination and your food preference (vegetarian, vegan, street food, or anything) and I’ll suggest a few local picks.';
  }

  if (
    q.includes('things to do') ||
    q.includes('activities') ||
    q.includes('attractions') ||
    q.includes('highlights') ||
    q.includes('places to visit')
  ) {
    if (dest) {
      return `A few highlights for ${dest.name}: ${dest.highlights.slice(0, 4).join(', ')}. The best season is ${dest.bestTime}. Want me to turn these into a day-by-day itinerary?`;
    }
    return 'Which city are you visiting? I can suggest its top sights and shape them into a day-by-day plan.';
  }

  if (q.includes('pack') || q.includes('luggage')) {
    if (dest) {
      return `For ${dest.name}, ${dest.weather.packingAdvice} Also keep chargers, travel documents, and any personal medication in your carry-on.`;
    }
    return 'For stress-free packing, start with weather-appropriate layers, comfortable walking shoes, a power adapter, essential medication, and offline copies of your travel documents. Tell me your destination for a tailored list.';
  }

  if (q.includes('visa') || q.includes('document') || q.includes('passport')) {
    return 'Before you go, check the destination’s official entry rules and passport validity requirements, then save copies of your ID, bookings, and insurance offline. Requirements vary by nationality, so use the relevant government or embassy site for the final check.';
  }

  if (q.includes('weekend') || q.includes('inspire') || q.includes('destination idea')) {
    if (dest) {
      return `${dest.name} could work well for a short escape: spend about ${Math.min(dest.idealDays, 4)} days around highlights like ${dest.highlights.slice(0, 3).join(', ')}. Share your starting city and I can help check whether it fits a weekend.`;
    }
    const weekendPicks = DESTINATIONS.filter((destination) => destination.idealDays <= 4)
      .slice(0, 4)
      .map((destination) => `${destination.name}, ${destination.country}`);
    return `For a weekend, choose somewhere with a short transfer and a few standout experiences. TripWise picks to consider: ${weekendPicks.join('; ')}. Share your starting city and I can narrow these down by travel time and budget.`;
  }

  if (dest) {
    if (q.includes('budget') || q.includes('cheap') || q.includes('save') || q.includes('cost')) {
      return `${dest.name} is best visited ${dest.bestTime}. A useful starting estimate is about ₹${dest.estimatedBudgetPerDayINR.toLocaleString('en-IN')} per person per day, before long-distance travel. I can make the itinerary Budget, Mid-Range, or Luxury.`;
    }

    if (q.includes('safe') || q.includes('safety')) {
      return `For ${dest.name}, keep valuables secure in busy areas and use trusted transport after dark. Local tips: ${dest.safetyTips.slice(0, 2).join(' ')} Check current official travel advisories before departure.`;
    }

    if (q.includes('transport') || q.includes('getting around') || q.includes('train') || q.includes('flight')) {
      return `For getting around ${dest.name}, compare public transport with licensed local taxis and check current timetables before you travel. For intercity journeys, confirm schedules and fares directly with the official operator.`;
    }

    return `${dest.name}, ${dest.country} is a lovely choice for ${dest.idealDays} days. Best time to visit: ${dest.bestTime}. Popular highlights include ${dest.highlights.slice(0, 3).join(', ')}. Want a custom itinerary or budget estimate?`;
  }

  if (q.includes('budget') || q.includes('cheap') || q.includes('save')) {
    return 'To travel on a budget, compare weekday and shoulder-season dates, set a daily cap before booking, and keep a little buffer for local transport and meals. Share a destination and group size and I can estimate a daily budget.';
  }

  if (q.includes('safe') || q.includes('safety')) {
    return 'For safer travel, share your itinerary with someone you trust, use licensed transport, keep emergency contacts offline, and check current official travel advisories. Which destination are you considering?';
  }

  if (q.includes('transport') || q.includes('getting around') || q.includes('train') || q.includes('flight')) {
    return 'I can help compare transport options. Tell me your origin, destination, and dates; for current schedules and fares, confirm directly with the official airline, rail, or bus provider.';
  }

  return 'I can help with destination ideas, local food, weather planning, packing, safety, and budgets. Try “What should I pack for Kyoto?” or “What can I do in Goa?” Or open the full planner for a day-by-day itinerary.';
}
