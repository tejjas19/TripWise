import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { MobileNav } from './components/MobileNav';
import { HomePage } from './components/HomePage';
import { ExploreDestinations } from './components/ExploreDestinations';
import { AIChatbotPlanner } from './components/AIChatbotPlanner';
import { StayBooking } from './components/StayBooking';
import { TransportBooking } from './components/TransportBooking';
import { MyTripsDashboard } from './components/MyTripsDashboard';
import { SmartFeaturesHub } from './components/SmartFeaturesHub';
import { ProfileWishlist } from './components/ProfileWishlist';
import { AuthModal } from './components/AuthModal';
import { FloatingAssistant } from './components/FloatingAssistant';
import { ToastContainer } from './components/ToastContainer';
import { Footer } from './components/Footer';

const AppShell: React.FC = () => {
  const { activeTab } = useApp();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const renderPage = () => {
    switch (activeTab) {
      case 'explore':
        return <ExploreDestinations />;
      case 'ai-planner':
        return <AIChatbotPlanner />;
      case 'stays':
        return <StayBooking />;
      case 'transport':
        return <TransportBooking />;
      case 'my-trips':
        return <MyTripsDashboard />;
      case 'smart-tools':
        return <SmartFeaturesHub />;
      case 'profile':
        return <ProfileWishlist />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1 pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <MobileNav />
      <FloatingAssistant />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
