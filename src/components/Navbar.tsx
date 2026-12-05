import React, { useRef, useEffect, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Compass,
  Moon,
  Sun,
  Trash2,
  User as UserIcon,
  LogIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENCY_RATES_FROM_INR } from '../data/travelData';
import { AppTab, CurrencyCode } from '../types';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'ai-planner', label: 'AI Planner' },
  { id: 'stays', label: 'Stays' },
  { id: 'transport', label: 'Transport' },
  { id: 'my-trips', label: 'My Trips' },
  { id: 'smart-tools', label: 'Smart Tools' },
];

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    user,
    isAuthenticated,
    openAuthModal,
    currency,
    setCurrency,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    clearNotifications,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className={`glass-nav sticky top-0 z-40 no-print ${activeTab === 'home' ? 'glass-nav-home' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 group shrink-0"
          aria-label="TripWise Home"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-[var(--text-primary)]">
                Trip<span className="text-blue-600 dark:text-sky-400">Wise</span>
              </span>
            </div>
            <p className="hidden md:block text-[10px] text-[var(--text-muted)] -mt-0.5">
              Dream It. Plan It. TripWise It.
            </p>
          </div>
        </button>

        {/* Desktop Primary Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-[var(--text-secondary)] hover:text-blue-600 dark:hover:text-sky-400 hover:bg-[var(--bg-accent-soft)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Currency Selector */}
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            aria-label="Select Currency"
            className="hidden sm:block text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--text-primary)] border border-[var(--border-color)] focus:outline-none focus:border-blue-500 cursor-pointer whitespace-nowrap min-w-[88px]"
          >
            {(Object.keys(CURRENCY_RATES_FROM_INR) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {CURRENCY_RATES_FROM_INR[code].symbol} {code}
              </option>
            ))}
          </select>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notification Center"
              className="relative p-2 rounded-xl bg-[var(--bg-accent-soft)] hover:bg-[var(--bg-accent-tint)] text-[var(--text-primary)] border border-[var(--border-color)] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Notifications</h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {unreadCount} unread updates
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Read all
                    </button>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearNotifications}
                        title="Clear notifications"
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-color)]">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                      You&apos;re all caught up! No new alerts.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left p-3.5 hover:bg-[var(--bg-accent-soft)] transition-colors flex gap-3 ${
                          !n.read ? 'bg-blue-50/60 dark:bg-blue-950/25' : ''
                        }`}
                      >
                        <span
                          className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                            !n.read ? 'bg-blue-600 dark:bg-sky-400' : 'bg-slate-300 dark:bg-slate-600'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {n.title}
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                              {n.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light or Dark Mode"
            className="p-2 rounded-xl bg-[var(--bg-accent-soft)] hover:bg-[var(--bg-accent-tint)] text-[var(--text-primary)] border border-[var(--border-color)] transition-colors"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-slate-700" />
            ) : (
              <Sun className="w-4 h-4 text-sky-300" />
            )}
          </button>

          {/* Auth / Profile Button */}
          {isAuthenticated ? (
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border transition-all ${
                activeTab === 'profile'
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-sky-300'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface-elevated)] hover:border-blue-400 text-[var(--text-primary)]'
              }`}
            >
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-7 h-7 rounded-full object-cover border border-blue-500/30"
              />
              <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
                {user.name.split(' ')[0]}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold btn-primary"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className="p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]"
                title="Profile & Wishlist"
              >
                <UserIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tablet Secondary Strip */}
      <div className="hidden md:flex lg:hidden border-t border-[var(--border-color)] px-4 py-1.5 gap-1 overflow-x-auto scrollbar-none">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-accent-soft)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
