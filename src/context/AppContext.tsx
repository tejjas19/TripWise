import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CURRENCY_RATES_FROM_INR,
  DESTINATIONS,
  INITIAL_DOCUMENT_CHECKLIST,
  INITIAL_NOTIFICATIONS,
  INITIAL_PACKING_ITEMS,
  INITIAL_REVIEWS,
  INITIAL_TRIPS,
  INITIAL_WISHLIST,
} from '../data/travelData';
import {
  AppTab,
  CurrencyCode,
  DocumentChecklistItem,
  Itinerary,
  NotificationItem,
  PackingItem,
  ReviewItem,
  SearchHistoryEntry,
  SmartToolTab,
  Stay,
  ToastMessage,
  TripRecord,
  UserProfile,
  WishlistItem,
} from '../types';

export interface PlannerPrefill {
  originCity?: string;
  destination?: string;
  startDate?: string;
  endDate?: string;
  travellers?: number;
  budgetTier?: 'Budget' | 'Mid-Range' | 'Luxury';
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark') => void;

  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  activeSmartTool: SmartToolTab;
  setActiveSmartTool: (tool: SmartToolTab) => void;

  user: UserProfile;
  isAuthenticated: boolean;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  loginUser: (profile: Partial<UserProfile> & { email: string; name: string }) => void;
  logoutUser: () => void;

  authModalOpen: boolean;
  authModalMode: 'login' | 'signup' | 'forgot';
  openAuthModal: (mode?: 'login' | 'signup' | 'forgot') => void;
  closeAuthModal: () => void;

  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;

  plannerPrefill: PlannerPrefill;
  setPlannerPrefill: (prefill: PlannerPrefill) => void;
  launchAIPlannerWith: (prefill: PlannerPrefill) => void;

  trips: TripRecord[];
  addTrip: (trip: TripRecord) => void;
  updateTrip: (id: string, patch: Partial<TripRecord>) => void;
  deleteTrip: (id: string) => void;

  savedItineraries: Itinerary[];
  activeItinerary: Itinerary | null;
  setActiveItinerary: (itinerary: Itinerary | null) => void;
  saveItinerary: (itinerary: Itinerary) => void;
  updateSavedItinerary: (itinerary: Itinerary) => void;
  deleteItinerary: (id: string) => void;

  wishlist: WishlistItem[];
  toggleWishlist: (item: Omit<WishlistItem, 'id' | 'savedAt'>) => void;
  isInWishlist: (title: string) => boolean;
  removeWishlistItem: (id: string) => void;

  searchHistory: SearchHistoryEntry[];
  recordSearch: (entry: Omit<SearchHistoryEntry, 'id' | 'searchedAt'>) => void;
  clearSearchHistory: () => void;

  recentlyViewedStays: Stay[];
  recordViewedStay: (stay: Stay) => void;

  compareDestinationIds: string[];
  toggleCompareDestination: (id: string) => void;

  packingItems: PackingItem[];
  setPackingItems: React.Dispatch<React.SetStateAction<PackingItem[]>>;
  documentItems: DocumentChecklistItem[];
  setDocumentItems: React.Dispatch<React.SetStateAction<DocumentChecklistItem[]>>;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  pushNotification: (title: string, message: string, type?: NotificationItem['type']) => void;

  reviews: ReviewItem[];
  addReview: (review: Omit<ReviewItem, 'id' | 'date'>) => void;

  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
}

const DEFAULT_USER: UserProfile = {
  id: 'demo-user-1',
  name: 'Rohan Malhotra',
  email: 'rohan.malhotra@tripwise.ai',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
  homeCity: 'Mumbai',
  bio: 'Design-loving explorer chasing mountain passes, coastal sunsets, and local street food.',
  travelStyle: 'Balanced Explorer',
  favouriteDestinations: ['Kyoto', 'Jaipur', 'Goa', 'Bali'],
  foodPreference: 'All',
  budgetTier: 'Mid-Range',
  preferredCurrency: 'INR',
  notifications: {
    emailUpdates: true,
    tripReminders: true,
    weatherAlerts: true,
  },
  privacy: {
    publicProfile: false,
    shareTripStats: true,
  },
  isGuest: false,
};

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('tripwise_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [activeTab, setActiveTabState] = useState<AppTab>('home');
  const [activeSmartTool, setActiveSmartTool] = useState<SmartToolTab>('budget');

  const [user, setUser] = useState<UserProfile>(() => loadLS('tripwise_user', DEFAULT_USER));
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadLS('tripwise_auth', true)
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot'>('login');

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('tripwise_currency') as CurrencyCode | null;
    return saved && CURRENCY_RATES_FROM_INR[saved] ? saved : 'INR';
  });

  const [plannerPrefill, setPlannerPrefill] = useState<PlannerPrefill>({
    originCity: 'Mumbai',
    destination: 'Bali',
    startDate: '2026-12-20',
    endDate: '2026-12-23',
    travellers: 2,
    budgetTier: 'Mid-Range',
  });

  const [trips, setTrips] = useState<TripRecord[]>(() => loadLS('tripwise_trips', INITIAL_TRIPS));
  const [savedItineraries, setSavedItineraries] = useState<Itinerary[]>(() =>
    loadLS('tripwise_itineraries', [])
  );
  const [activeItinerary, setActiveItinerary] = useState<Itinerary | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() =>
    loadLS('tripwise_wishlist', INITIAL_WISHLIST)
  );
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>(() =>
    loadLS('tripwise_searches', [
      {
        id: 'sh-1',
        from: 'Mumbai',
        to: 'Kyoto, Japan',
        startDate: '2027-04-02',
        endDate: '2027-04-07',
        travellers: 2,
        searchedAt: '2 days ago',
      },
      {
        id: 'sh-2',
        from: 'Delhi',
        to: 'Manali, India',
        startDate: '2026-12-26',
        endDate: '2026-12-30',
        travellers: 4,
        searchedAt: '5 days ago',
      },
    ])
  );
  const [recentlyViewedStays, setRecentlyViewedStays] = useState<Stay[]>(() =>
    loadLS('tripwise_recent_stays', [])
  );
  const [compareDestinationIds, setCompareDestinationIds] = useState<string[]>([
    DESTINATIONS[0].id,
    DESTINATIONS[3].id,
  ]);
  const [packingItems, setPackingItems] = useState<PackingItem[]>(() =>
    loadLS('tripwise_packing', INITIAL_PACKING_ITEMS)
  );
  const [documentItems, setDocumentItems] = useState<DocumentChecklistItem[]>(() =>
    loadLS('tripwise_docs', INITIAL_DOCUMENT_CHECKLIST)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadLS('tripwise_notifications', INITIAL_NOTIFICATIONS)
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    loadLS('tripwise_reviews', INITIAL_REVIEWS)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tripwise_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tripwise_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('tripwise_auth', JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('tripwise_trips', JSON.stringify(trips));
  }, [trips]);

  useEffect(() => {
    localStorage.setItem('tripwise_itineraries', JSON.stringify(savedItineraries));
  }, [savedItineraries]);

  useEffect(() => {
    localStorage.setItem('tripwise_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('tripwise_searches', JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('tripwise_recent_stays', JSON.stringify(recentlyViewedStays));
  }, [recentlyViewedStays]);

  useEffect(() => {
    localStorage.setItem('tripwise_packing', JSON.stringify(packingItems));
  }, [packingItems]);

  useEffect(() => {
    localStorage.setItem('tripwise_docs', JSON.stringify(documentItems));
  }, [documentItems]);

  useEffect(() => {
    localStorage.setItem('tripwise_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('tripwise_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const setThemeMode = (mode: 'light' | 'dark') => setTheme(mode);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code);
    localStorage.setItem('tripwise_currency', code);
    setUser((prev) => ({ ...prev, preferredCurrency: code }));
  };

  const showToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'info'
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        message,
        type,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  };

  const loginUser = (profile: Partial<UserProfile> & { email: string; name: string }) => {
    setUser((prev) => ({
      ...prev,
      ...profile,
      isGuest: false,
    }));
    setIsAuthenticated(true);
    setAuthModalOpen(false);
    showToast(`Welcome back to TripWise, ${profile.name}!`, 'success');
  };

  const logoutUser = () => {
    setIsAuthenticated(false);
    setUser((prev) => ({ ...prev, isGuest: true }));
    showToast('Signed out successfully.', 'info');
  };

  const openAuthModal = (mode: 'login' | 'signup' | 'forgot' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const launchAIPlannerWith = (prefill: PlannerPrefill) => {
    setPlannerPrefill((prev) => ({ ...prev, ...prefill }));
    setActiveTab('ai-planner');
  };

  const addTrip = (trip: TripRecord) => {
    setTrips((prev) => [trip, ...prev]);
    pushNotification('Trip Added', `"${trip.title}" added to My Trips.`, 'success');
  };

  const updateTrip = (id: string, patch: Partial<TripRecord>) => {
    setTrips((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const deleteTrip = (id: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
    showToast('Trip removed from your dashboard.', 'info');
  };

  const saveItinerary = (itinerary: Itinerary) => {
    const flagged = { ...itinerary, isSaved: true };
    setSavedItineraries((prev) => {
      const exists = prev.some((item) => item.id === flagged.id);
      if (exists) return prev.map((item) => (item.id === flagged.id ? flagged : item));
      return [flagged, ...prev];
    });
    setActiveItinerary(flagged);
    pushNotification('Itinerary Saved', `${flagged.title} saved to your library.`, 'success');
  };

  const updateSavedItinerary = (itinerary: Itinerary) => {
    setSavedItineraries((prev) => prev.map((item) => (item.id === itinerary.id ? itinerary : item)));
    if (activeItinerary?.id === itinerary.id) {
      setActiveItinerary(itinerary);
    }
  };

  const deleteItinerary = (id: string) => {
    setSavedItineraries((prev) => prev.filter((i) => i.id !== id));
    if (activeItinerary?.id === id) setActiveItinerary(null);
    showToast('Saved itinerary deleted.', 'info');
  };

  const isInWishlist = (title: string) =>
    wishlist.some((item) => item.title.toLowerCase() === title.toLowerCase());

  const toggleWishlist = (item: Omit<WishlistItem, 'id' | 'savedAt'>) => {
    const existing = wishlist.find(
      (w) => w.title.toLowerCase() === item.title.toLowerCase() && w.category === item.category
    );
    if (existing) {
      setWishlist((prev) => prev.filter((w) => w.id !== existing.id));
      showToast(`Removed "${item.title}" from Wishlist.`, 'info');
    } else {
      setWishlist((prev) => [
        {
          ...item,
          id: `wish-${Date.now()}`,
          savedAt: 'Just now',
        },
        ...prev,
      ]);
      showToast(`Saved "${item.title}" to Wishlist!`, 'success');
    }
  };

  const removeWishlistItem = (id: string) => {
    setWishlist((prev) => prev.filter((w) => w.id !== id));
    showToast('Removed from Wishlist.', 'info');
  };

  const recordSearch = (entry: Omit<SearchHistoryEntry, 'id' | 'searchedAt'>) => {
    if (!entry.to.trim()) return;
    setSearchHistory((prev) => [
      {
        ...entry,
        id: `sh-${Date.now()}`,
        searchedAt: 'Just now',
      },
      ...prev.filter((s) => s.to.toLowerCase() !== entry.to.toLowerCase()).slice(0, 7),
    ]);
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    showToast('Search history cleared.', 'info');
  };

  const recordViewedStay = (stay: Stay) => {
    setRecentlyViewedStays((prev) => [
      stay,
      ...prev.filter((s) => s.id !== stay.id).slice(0, 5),
    ]);
  };

  const toggleCompareDestination = (id: string) => {
    setCompareDestinationIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 destinations at once.', 'warning');
        return [...prev.slice(1), id];
      }
      showToast('Added destination to Compare.', 'success');
      return [...prev, id];
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const clearNotifications = () => setNotifications([]);

  const addReview = (review: Omit<ReviewItem, 'id' | 'date'>) => {
    setReviews((prev) => [
      {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      },
      ...prev,
    ]);
    showToast('Thank you! Your review has been published.', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setThemeMode,
        activeTab,
        setActiveTab,
        activeSmartTool,
        setActiveSmartTool,
        user,
        isAuthenticated,
        updateUserProfile,
        loginUser,
        logoutUser,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        currency,
        setCurrency,
        plannerPrefill,
        setPlannerPrefill,
        launchAIPlannerWith,
        trips,
        addTrip,
        updateTrip,
        deleteTrip,
        savedItineraries,
        activeItinerary,
        setActiveItinerary,
        saveItinerary,
        updateSavedItinerary,
        deleteItinerary,
        wishlist,
        toggleWishlist,
        isInWishlist,
        removeWishlistItem,
        searchHistory,
        recordSearch,
        clearSearchHistory,
        recentlyViewedStays,
        recordViewedStay,
        compareDestinationIds,
        toggleCompareDestination,
        packingItems,
        setPackingItems,
        documentItems,
        setDocumentItems,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        clearNotifications,
        pushNotification,
        reviews,
        addReview,
        toasts,
        showToast,
        dismissToast,
        assistantOpen,
        setAssistantOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
