export type AppTab =
  | 'home'
  | 'explore'
  | 'ai-planner'
  | 'stays'
  | 'transport'
  | 'my-trips'
  | 'smart-tools'
  | 'profile';

export type SmartToolTab =
  | 'budget'
  | 'map'
  | 'weather'
  | 'packing'
  | 'documents'
  | 'compare'
  | 'currency'
  | 'safety'
  | 'reviews';

export type DestinationCategory =
  | 'Mountains'
  | 'Beaches'
  | 'Adventure'
  | 'Historical'
  | 'Romantic'
  | 'International'
  | 'Weekend Getaways'
  | 'Hidden Gems';

export type StayType =
  | 'Hotel'
  | 'Resort'
  | 'Hostel'
  | 'Villa'
  | 'Homestay'
  | 'Apartment';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'JPY' | 'THB' | 'SGD';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  homeCity: string;
  bio: string;
  travelStyle: 'Budget Backpacker' | 'Balanced Explorer' | 'Comfort Seeker' | 'Luxury Traveller';
  favouriteDestinations: string[];
  foodPreference: 'All' | 'Vegetarian' | 'Vegan' | 'Local Street Food' | 'Fine Dining';
  budgetTier: 'Budget' | 'Mid-Range' | 'Luxury';
  preferredCurrency: CurrencyCode;
  notifications: {
    emailUpdates: boolean;
    tripReminders: boolean;
    weatherAlerts: boolean;
  };
  privacy: {
    publicProfile: boolean;
    shareTripStats: boolean;
  };
  isGuest?: boolean;
}

export interface DestinationAttraction {
  name: string;
  category: string;
  duration: string;
  estimatedCostINR: number;
  coordinates: [number, number];
  description: string;
}

export interface DestinationWeather {
  tempC: number;
  condition: 'Sunny' | 'Clear' | 'Partly Cloudy' | 'Misty' | 'Tropical Breeze' | 'Crisp Alpine';
  humidity: number;
  windKmh: number;
  forecast: { day: string; highC: number; lowC: number; condition: string }[];
  packingAdvice: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: string;
  categories: DestinationCategory[];
  image: string;
  tagline: string;
  description: string;
  bestTime: string;
  estimatedBudgetPerDayINR: number;
  idealDays: number;
  rating: number;
  reviewCount: number;
  coordinates: [number, number];
  highlights: string[];
  topRestaurants: { name: string; cuisine: string; priceRange: string; mustTry: string }[];
  attractions: DestinationAttraction[];
  weather: DestinationWeather;
  safetyRating: number;
  safetyTips: string[];
  emergencyContacts: { label: string; number: string }[];
  tags: ('Popular' | 'Trending' | 'Budget' | 'Weekend')[];
}

export interface Stay {
  id: string;
  name: string;
  destinationId: string;
  destinationName: string;
  location: string;
  type: StayType;
  image: string;
  rating: number;
  reviewCount: number;
  pricePerNightINR: number;
  amenities: string[];
  description: string;
  coordinates: [number, number];
  highlightBadge?: string;
}

export interface ItinerarySlot {
  id: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  time: string;
  title: string;
  type: 'Attraction' | 'Restaurant' | 'Transport' | 'Experience' | 'Leisure';
  location: string;
  description: string;
  estimatedCostINR: number;
  travelTime: string;
}

export interface ItineraryDay {
  day: number;
  dateLabel: string;
  theme: string;
  slots: ItinerarySlot[];
  dailyBudgetINR: number;
}

export interface Itinerary {
  id: string;
  title: string;
  originCity: string;
  destination: string;
  packingTips?: string[];
  startDate: string;
  endDate: string;
  travellers: number;
  budgetTier: 'Budget' | 'Mid-Range' | 'Luxury';
  travelStyle: string;
  foodPreference: string;
  transportMode: string;
  interests: string[];
  hotelSuggestion: {
    name: string;
    type: string;
    estimatedPerNightINR: number;
    reason: string;
  };
  transportRecommendation: {
    mode: string;
    summary: string;
    estimatedRoundTripINR: number;
  };
  days: ItineraryDay[];
  totalEstimatedCostINR: number;
  createdAt: string;
  isSaved?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  quickReplies?: string[];
  itineraryId?: string;
}

export interface TripRecord {
  id: string;
  title: string;
  originCity: string;
  destination: string;
  destinationImage: string;
  startDate: string;
  endDate: string;
  travellers: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  totalBudgetINR: number;
  itineraryId?: string;
  notes?: string;
  timelineMilestones: { label: string; date: string; done: boolean }[];
}

export interface WishlistItem {
  id: string;
  category: 'Destinations' | 'Hotels' | 'Restaurants' | 'Activities' | 'Itineraries';
  title: string;
  subtitle: string;
  image?: string;
  meta?: string;
  refId?: string;
  savedAt: string;
}

export interface PackingItem {
  id: string;
  name: string;
  category: 'Clothing' | 'Toiletries' | 'Electronics' | 'Health & Safety' | 'Gear';
  packed: boolean;
  aiRecommended?: boolean;
}

export interface DocumentChecklistItem {
  id: string;
  title: string;
  category: 'Identity & Visas' | 'Tickets & Stays' | 'Finance & Insurance' | 'Emergency Copies';
  checked: boolean;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'alert';
  time: string;
  read: boolean;
}

export interface ReviewItem {
  id: string;
  targetId: string;
  targetName: string;
  targetType: 'Destination' | 'Stay';
  author: string;
  avatar: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface SearchHistoryEntry {
  id: string;
  from: string;
  to: string;
  startDate: string;
  endDate: string;
  travellers: number;
  searchedAt: string;
}
