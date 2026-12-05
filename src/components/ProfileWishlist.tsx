import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Heart,
  LogIn,
  LogOut,
  Moon,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENCY_RATES_FROM_INR } from '../data/travelData';
import { CurrencyCode, UserProfile, WishlistItem } from '../types';

const WISHLIST_CATEGORIES: ('All' | WishlistItem['category'])[] = [
  'All',
  'Destinations',
  'Hotels',
  'Restaurants',
  'Activities',
  'Itineraries',
];

export const ProfileWishlist: React.FC = () => {
  const {
    user,
    isAuthenticated,
    updateUserProfile,
    openAuthModal,
    logoutUser,
    theme,
    setThemeMode,
    currency,
    setCurrency,
    wishlist,
    toggleWishlist,
    removeWishlistItem,
    launchAIPlannerWith,
    setActiveTab,
    showToast,
  } = useApp();

  const [sectionTab, setSectionTab] = useState<'profile' | 'wishlist'>('profile');
  const [wishCat, setWishCat] = useState<'All' | WishlistItem['category']>('All');
  const [favInput, setFavInput] = useState('');

  // Local editable copy
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [homeCity, setHomeCity] = useState(user.homeCity);
  const [bio, setBio] = useState(user.bio);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [travelStyle, setTravelStyle] = useState<UserProfile['travelStyle']>(user.travelStyle);
  const [budgetTier, setBudgetTier] = useState<UserProfile['budgetTier']>(user.budgetTier);
  const [foodPref, setFoodPref] = useState<UserProfile['foodPreference']>(user.foodPreference);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setHomeCity(user.homeCity);
    setBio(user.bio);
    setAvatarUrl(user.avatarUrl);
    setTravelStyle(user.travelStyle);
    setBudgetTier(user.budgetTier);
    setFoodPref(user.foodPreference);
  }, [user]);

  const PRESET_AVATARS = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  ];

  // Add custom wishlist item
  const [newWishTitle, setNewWishTitle] = useState('');
  const [newWishCat, setNewWishCat] = useState<WishlistItem['category']>('Activities');
  const [newWishSub, setNewWishSub] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      homeCity: homeCity.trim() || user.homeCity,
      bio,
      avatarUrl,
      travelStyle,
      budgetTier,
      foodPreference: foodPref,
    });
    showToast('Profile & travel preferences saved!', 'success');
  };

  const handleAddFavouriteDest = () => {
    if (!favInput.trim()) return;
    if (user.favouriteDestinations.includes(favInput.trim())) return;
    updateUserProfile({
      favouriteDestinations: [...user.favouriteDestinations, favInput.trim()],
    });
    setFavInput('');
  };

  const handleRemoveFavouriteDest = (dest: string) => {
    updateUserProfile({
      favouriteDestinations: user.favouriteDestinations.filter((d) => d !== dest),
    });
  };

  const filteredWishlist = wishlist.filter((w) =>
    wishCat === 'All' ? true : w.category === wishCat
  );

  const handleAddCustomWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWishTitle.trim()) return;
    toggleWishlist({
      category: newWishCat,
      title: newWishTitle.trim(),
      subtitle: newWishSub.trim() || 'Saved custom travel pick',
    });
    setNewWishTitle('');
    setNewWishSub('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-600 dark:text-sky-400 text-xs font-bold mb-2">
            <UserIcon className="w-3.5 h-3.5" />
            <span>Account & Saved Collections</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            Profile & Wishlist
          </h1>
        </div>

        <div className="flex gap-2 bg-[var(--bg-card)] p-1.5 rounded-2xl border border-[var(--border-color)] self-start">
          <button
            onClick={() => setSectionTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              sectionTab === 'profile'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Profile & Settings</span>
          </button>
          <button
            onClick={() => setSectionTab('wishlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              sectionTab === 'wishlist'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Wishlist ({wishlist.length})</span>
          </button>
        </div>
      </div>

      {sectionTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Summary Card */}
          <div className="lg:col-span-4 trip-card-static rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-500/40"
              />
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold text-[var(--text-primary)] truncate">
                  {user.name}
                </h2>
                <p className="text-xs text-[var(--text-muted)] truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300 text-[10px] font-bold">
                  {user.travelStyle}
                </span>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{user.bio}</p>

            {/* Theme Preference */}
            <div className="p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-color)] space-y-2.5">
              <div className="text-xs font-extrabold text-[var(--text-primary)]">Theme Preference</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setThemeMode('light')}
                  className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                    theme === 'light'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </button>
                <button
                  onClick={() => setThemeMode('dark')}
                  className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                    theme === 'dark'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </button>
              </div>
            </div>

            {/* Auth Action */}
            {isAuthenticated ? (
              <button
                onClick={logoutUser}
                className="w-full py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="w-full py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Switch Account</span>
              </button>
            )}
          </div>

          {/* Right Edit Form + Preferences + Notifications/Privacy */}
          <div className="lg:col-span-8 space-y-6">
            <form onSubmit={handleSaveProfile} className="trip-card-static rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                Edit Profile & Travel Preferences
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Home City</label>
                  <input
                    type="text"
                    value={homeCity}
                    onChange={(e) => setHomeCity(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Profile Photo URL</label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-[var(--text-muted)]">Presets:</span>
                    {PRESET_AVATARS.map((url, idx) => (
                      <button
                        type="button"
                        key={url}
                        onClick={() => setAvatarUrl(url)}
                        aria-label={`Select preset avatar ${idx + 1}`}
                        className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-transform ${
                          avatarUrl === url ? 'border-blue-600 scale-110' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Travel Style</label>
                  <select
                    value={travelStyle}
                    onChange={(e) => setTravelStyle(e.target.value as UserProfile['travelStyle'])}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  >
                    <option>Budget Backpacker</option>
                    <option>Balanced Explorer</option>
                    <option>Comfort Seeker</option>
                    <option>Luxury Traveller</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Budget Preference</label>
                  <select
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value as UserProfile['budgetTier'])}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  >
                    <option>Budget</option>
                    <option>Mid-Range</option>
                    <option>Luxury</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Preferred Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                  >
                    {(Object.keys(CURRENCY_RATES_FROM_INR) as CurrencyCode[]).map((c) => (
                      <option key={c} value={c}>
                        {c} ({CURRENCY_RATES_FROM_INR[c].name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[var(--text-muted)]">Food Preference</label>
                <select
                  value={foodPref}
                  onChange={(e) => setFoodPref(e.target.value as UserProfile['foodPreference'])}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
                >
                  <option>All</option>
                  <option>Vegetarian</option>
                  <option>Vegan</option>
                  <option>Local Street Food</option>
                  <option>Fine Dining</option>
                </select>
              </div>

              {/* Favourite Destinations */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-[var(--text-muted)] block">
                  Favourite Destinations
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {user.favouriteDestinations.map((dest) => (
                    <span
                      key={dest}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300 text-xs font-bold"
                    >
                      {dest}
                      <button
                        type="button"
                        onClick={() => handleRemoveFavouriteDest(dest)}
                        className="hover:text-rose-500"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={favInput}
                    onChange={(e) => setFavInput(e.target.value)}
                    placeholder="Add favourite destination..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddFavouriteDest}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-xs font-bold hover:border-blue-500"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" className="px-5 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>

            {/* Notifications & Privacy Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="trip-card-static rounded-3xl p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  Notification Settings
                </h3>
                {(
                  [
                    { key: 'emailUpdates', label: 'Email trip digests' },
                    { key: 'tripReminders', label: 'Countdown & checklist alerts' },
                    { key: 'weatherAlerts', label: 'Destination weather advisories' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between text-xs cursor-pointer">
                    <span className="text-[var(--text-secondary)]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={user.notifications[item.key]}
                      onChange={(e) =>
                        updateUserProfile({
                          notifications: { ...user.notifications, [item.key]: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                  </label>
                ))}
              </div>

              <div className="trip-card-static rounded-3xl p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  Privacy Settings
                </h3>
                {(
                  [
                    { key: 'publicProfile', label: 'Public traveller profile' },
                    { key: 'shareTripStats', label: 'Show trip stats on reviews' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between text-xs cursor-pointer">
                    <span className="text-[var(--text-secondary)]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={user.privacy[item.key]}
                      onChange={(e) =>
                        updateUserProfile({
                          privacy: { ...user.privacy, [item.key]: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-blue-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* WISHLIST SECTION */
        <div className="space-y-6">
          <div className="trip-card-static rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {WISHLIST_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setWishCat(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${
                    wishCat === cat
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-color)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddCustomWish} className="flex flex-wrap sm:flex-nowrap gap-2">
              <select
                value={newWishCat}
                onChange={(e) => setNewWishCat(e.target.value as WishlistItem['category'])}
                className="px-2.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs font-semibold"
              >
                <option value="Destinations">Destinations</option>
                <option value="Hotels">Hotels</option>
                <option value="Restaurants">Restaurants</option>
                <option value="Activities">Activities</option>
                <option value="Itineraries">Itineraries</option>
              </select>
              <input
                type="text"
                value={newWishTitle}
                onChange={(e) => setNewWishTitle(e.target.value)}
                placeholder="Add spot, stay, or food..."
                className="px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs min-w-[180px]"
              />
              <input
                type="text"
                value={newWishSub}
                onChange={(e) => setNewWishSub(e.target.value)}
                placeholder="City / note"
                className="px-3 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-xs"
              />
              <button type="submit" className="px-3.5 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          {filteredWishlist.length === 0 ? (
            <div className="trip-card-static rounded-3xl p-10 text-center space-y-3">
              <Heart className="w-8 h-8 text-blue-500 mx-auto" />
              <p className="text-sm font-bold text-[var(--text-primary)]">
                No saved {wishCat === 'All' ? 'items' : wishCat.toLowerCase()} yet.
              </p>
              <button
                onClick={() => setActiveTab('explore')}
                className="px-4 py-2 rounded-xl btn-primary text-xs font-bold"
              >
                Explore Destinations & Stays
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWishlist.map((item) => (
                <div key={item.id} className="trip-card rounded-3xl overflow-hidden flex flex-col justify-between">
                  <div>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-36 object-cover"
                      />
                    )}
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-accent-soft)] text-blue-700 dark:text-sky-300 text-[10px] font-bold">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">{item.savedAt}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[var(--text-primary)]">{item.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
                      {item.meta && (
                        <div className="text-[11px] font-bold text-blue-600 dark:text-sky-400">
                          {item.meta}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex gap-2">
                    <button
                      onClick={() =>
                        launchAIPlannerWith({ destination: item.title.split(',')[0] })
                      }
                      className="flex-1 py-2 rounded-xl btn-primary text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Plan Trip</span>
                    </button>
                    <button
                      onClick={() => removeWishlistItem(item.id)}
                      className="p-2 rounded-xl border border-[var(--border-color)] text-[var(--text-muted)] hover:text-rose-500"
                      title="Remove from Wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
