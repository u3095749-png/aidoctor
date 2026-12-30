import React, { useState } from 'react';
import {
  Stethoscope,
  Activity,
  BookOpen,
  Pill,
  Utensils,
  Heart,
  ShieldAlert,
  Bookmark,
  History,
  User,
  Info,
  Menu,
  X,
  Home,
  MessageSquare,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

import { HomeDashboard } from './components/HomeDashboard';
import { AIDoctorChat } from './components/AIDoctorChat';
import { SymptomChecker } from './components/SymptomChecker';
import { DiseaseLibrary } from './components/DiseaseLibrary';
import { MedicinesHub } from './components/MedicinesHub';
import { FoodNutrition } from './components/FoodNutrition';
import { HomeRemedies } from './components/HomeRemedies';
import { EmergencyGuide } from './components/EmergencyGuide';
import { SavedGuides } from './components/SavedGuides';
import { HealthHistory } from './components/HealthHistory';
import { UserProfile } from './components/UserProfile';
import { AboutDisclaimer } from './components/AboutDisclaimer';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [navParam, setNavParam] = useState<string | undefined>(undefined);
  const [searchQueryParam, setSearchQueryParam] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (page: string, param?: string) => {
    setCurrentPage(page);
    setNavParam(param);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQueryParam(query);
    setCurrentPage('ai-chat');
  };

  const primaryNavItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'symptom-checker', label: 'Symptoms', icon: Stethoscope },
    { id: 'ai-chat', label: 'Chat', icon: MessageSquare },
    { id: 'food-nutrition', label: 'Health Tips', icon: Heart },
    { id: 'about', label: 'About', icon: Info },
  ];

  const allToolsNav = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'ai-chat', label: 'AI Doctor', icon: Sparkles },
    { id: 'symptom-checker', label: 'Pain Checker', icon: Activity },
    { id: 'disease-library', label: 'Diseases', icon: BookOpen },
    { id: 'medicine-guide', label: 'Medicines', icon: Pill },
    { id: 'food-nutrition', label: 'Nutrition', icon: Utensils },
    { id: 'home-remedies', label: 'Remedies', icon: Heart },
    { id: 'emergency-guide', label: 'Emergency', icon: ShieldAlert, highlight: true },
    { id: 'saved-guides', label: 'Saved', icon: Bookmark },
    { id: 'health-history', label: 'History', icon: History },
    { id: 'user-profile', label: 'Profile', icon: User },
    { id: 'about', label: 'About', icon: Info },
  ];

  const isHome = currentPage === 'home';

  return (
    <div className="min-h-screen bg-[#06070b] text-slate-100 font-sans flex flex-col selection:bg-amber-400 selection:text-slate-950">
      {/* Unified Top Navigation Bar matching the exact AI Doctor dark gold design */}
      <header className="sticky top-0 z-40 bg-[#06070b]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Zone 1: Brand Emblem */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-3 cursor-pointer shrink-0 group text-left"
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 48 48"
                className="w-10 h-10 drop-shadow-[0_0_12px_rgba(247,193,67,0.45)] group-hover:scale-105 transition-transform"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="goldCross" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="55%" stopColor="#f5c044" />
                    <stop offset="100%" stopColor="#d98a18" />
                  </linearGradient>
                </defs>
                <path
                  d="M19 6h10a2 2 0 0 1 2 2v11h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H31v11a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2V29H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h11V8a2 2 0 0 1 2-2z"
                  fill="url(#goldCross)"
                />
                <path
                  d="M3 24h11l3-6 4 12 4-9 3 3h17"
                  fill="none"
                  stroke="#06070b"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M3 24h11l3-6 4 12 4-9 3 3h17"
                  fill="none"
                  stroke="#fff7d6"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-[#fde68a] whitespace-nowrap">
                AI Doctor
              </span>
              <span className="block text-[11px] text-slate-300/90 font-medium whitespace-nowrap">
                Smart Care, Always
              </span>
            </div>
          </button>

          {/* Zone 2: Center Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/15 rounded-full p-1 backdrop-blur-md">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                currentPage === item.id ||
                (item.id === 'health-tips' && currentPage === 'food-nutrition');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-400/15 text-amber-200 border border-amber-400/45 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-300'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Right Primary Action + Mobile Menu */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('ai-chat')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0b0d14] hover:bg-[#141724] text-amber-200 text-xs font-semibold border border-amber-400/55 hover:border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.2)] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[72px] z-50 bg-[#0b0d14]/98 backdrop-blur-xl border-b border-white/15 shadow-2xl p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {allToolsNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`p-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-400 text-slate-950'
                      : item.highlight
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] border border-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Secondary Tool Strip on Inner Pages so all MediPulse modules are 1 click away */}
      {!isHome && (
        <div className="bg-[#0b0d14] border-b border-white/10 px-4 lg:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {allToolsNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-400 text-slate-950'
                      : item.highlight
                        ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main
        className={
          isHome
            ? 'flex-1 w-full bg-[#06070b]'
            : 'flex-1 w-full bg-slate-50 text-slate-900'
        }
      >
        {isHome ? (
          <HomeDashboard onNavigate={handleNavigate} onSearchSubmit={handleSearchSubmit} />
        ) : (
          <div className="max-w-7xl w-full mx-auto px-4 lg:px-8 pt-8">
            {currentPage === 'ai-chat' && (
              <AIDoctorChat
                initialQuery={searchQueryParam}
                onInitialQueryConsumed={() => setSearchQueryParam(undefined)}
                onNavigate={handleNavigate}
              />
            )}
            {currentPage === 'symptom-checker' && (
              <SymptomChecker onNavigate={handleNavigate} />
            )}
            {currentPage === 'disease-library' && (
              <DiseaseLibrary initialCategory={navParam} onNavigate={handleNavigate} />
            )}
            {currentPage === 'medicine-guide' && (
              <MedicinesHub initialParam={navParam} onNavigate={handleNavigate} />
            )}
            {currentPage === 'food-nutrition' && (
              <FoodNutrition onNavigate={handleNavigate} />
            )}
            {currentPage === 'home-remedies' && (
              <HomeRemedies onNavigate={handleNavigate} />
            )}
            {currentPage === 'emergency-guide' && (
              <EmergencyGuide onNavigate={handleNavigate} />
            )}
            {currentPage === 'saved-guides' && (
              <SavedGuides onNavigate={handleNavigate} />
            )}
            {currentPage === 'health-history' && (
              <HealthHistory onNavigate={handleNavigate} />
            )}
            {currentPage === 'user-profile' && (
              <UserProfile onNavigate={handleNavigate} />
            )}
            {currentPage === 'about' && (
              <AboutDisclaimer onNavigate={handleNavigate} />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#06070b] text-slate-400 py-12 px-4 lg:px-8 border-t border-white/10 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-amber-200 font-bold text-base">
              <Stethoscope className="w-5 h-5 text-amber-400" />
              <span>AI Doctor · MediPulse AI</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Your personal AI health assistant providing educational guidance, symptom insights, and verified OTC medicine information.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">Quick Links</h4>
            <ul className="space-y-1.5">
              <li><button type="button" onClick={() => handleNavigate('ai-chat')} className="hover:text-amber-300 transition-colors cursor-pointer">AI Doctor Assistant</button></li>
              <li><button type="button" onClick={() => handleNavigate('symptom-checker')} className="hover:text-amber-300 transition-colors cursor-pointer">Find My Pain Checker</button></li>
              <li><button type="button" onClick={() => handleNavigate('disease-library')} className="hover:text-amber-300 transition-colors cursor-pointer">Disease Library</button></li>
              <li><button type="button" onClick={() => handleNavigate('medicine-guide')} className="hover:text-amber-300 transition-colors cursor-pointer">Medicine Information</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">Health Resources</h4>
            <ul className="space-y-1.5">
              <li><button type="button" onClick={() => handleNavigate('food-nutrition')} className="hover:text-amber-300 transition-colors cursor-pointer">Food & Nutrition Guide</button></li>
              <li><button type="button" onClick={() => handleNavigate('home-remedies')} className="hover:text-amber-300 transition-colors cursor-pointer">Home Remedies & Care</button></li>
              <li><button type="button" onClick={() => handleNavigate('emergency-guide')} className="hover:text-amber-300 transition-colors cursor-pointer">Emergency Health Guide</button></li>
              <li><button type="button" onClick={() => handleNavigate('user-profile')} className="hover:text-amber-300 transition-colors cursor-pointer">Personal Health Profile</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs">Medical Disclaimer</h4>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              This platform provides educational health information and is not a substitute for professional medical diagnosis or treatment. For emergencies, call 911 / 1122 immediately.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} MediPulse AI · AI Doctor. All rights reserved.</p>
          <div className="flex gap-6">
            <button type="button" onClick={() => handleNavigate('about')} className="hover:text-slate-300 cursor-pointer">Privacy & Terms</button>
            <button type="button" onClick={() => handleNavigate('about')} className="hover:text-slate-300 cursor-pointer">Medical Review Board</button>
            <button type="button" onClick={() => handleNavigate('emergency-guide')} className="hover:text-slate-300 cursor-pointer">Emergency Contacts</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
