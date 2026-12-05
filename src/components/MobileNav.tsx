import React from 'react';
import { Briefcase, Compass, Home, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

const MOBILE_TABS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'ai-planner', label: 'AI Planner', icon: Sparkles },
  { id: 'my-trips', label: 'My Trips', icon: Briefcase },
  { id: 'profile', label: 'Profile', icon: User },
];

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-nav border-t border-[var(--border-color)] px-2 py-1.5 no-print"
    >
      <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                isActive
                  ? 'text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-blue-950/60 font-bold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] mt-0.5 leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
