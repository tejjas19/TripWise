import React, { useState } from 'react';
import { Compass, Mail, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { setActiveTab, setActiveSmartTool, showToast } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'warning');
      return;
    }
    showToast(`Subscribed ${email} to TripWise curated travel dispatches!`, 'success');
    setEmail('');
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80 pb-20 md:pb-8 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-600/25">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-lg text-white">
                  Trip<span className="text-sky-400">Wise</span>
                </div>
                <p className="text-[11px] text-sky-300/90 font-medium">
                  Dream It. Plan It. TripWise It.
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your AI-powered travel co-pilot for personalized day-wise itineraries, transparent stay discovery, official transport links, and smart trip tools.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>Zero fake fares • Direct partner redirects</span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => setActiveTab('ai-planner')} className="hover:text-sky-400 transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  AI Itinerary Chatbot
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('explore')} className="hover:text-sky-400 transition-colors">
                  Explore Destinations
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('stays')} className="hover:text-sky-400 transition-colors">
                  Hotels, Villas & Hostels
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('transport')} className="hover:text-sky-400 transition-colors">
                  Flights, Trains, Buses & Cabs
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('my-trips')} className="hover:text-sky-400 transition-colors">
                  My Trips & Countdown
                </button>
              </li>
            </ul>
          </div>

          {/* Smart Tools */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Smart Travel Suite
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => {
                    setActiveSmartTool('budget');
                    setActiveTab('smart-tools');
                  }}
                  className="hover:text-sky-400 transition-colors"
                >
                  Smart Budget Planner
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveSmartTool('map');
                    setActiveTab('smart-tools');
                  }}
                  className="hover:text-sky-400 transition-colors"
                >
                  Interactive Route Map
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveSmartTool('packing');
                    setActiveTab('smart-tools');
                  }}
                  className="hover:text-sky-400 transition-colors"
                >
                  AI Packing & Document Checklists
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveSmartTool('compare');
                    setActiveTab('smart-tools');
                  }}
                  className="hover:text-sky-400 transition-colors"
                >
                  Destination Comparison
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveSmartTool('safety');
                    setActiveTab('smart-tools');
                  }}
                  className="hover:text-sky-400 transition-colors"
                >
                  Safety Tips & Emergency SOS
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Weekly Destination Drops
            </h4>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              Get seasonal travel guides, hidden-gem picks, and smart route ideas straight to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
              >
                Join
              </button>
            </form>
            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>Crafted for modern explorers worldwide</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} TripWise Travel Technologies. All rights reserved.</p>
          <p className="font-semibold text-slate-400">Dream It. Plan It. TripWise It.</p>
        </div>
      </div>
    </footer>
  );
};
