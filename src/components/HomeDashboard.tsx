import React, { useState } from 'react';
import {
  Search,
  ShieldCheck,
  Activity,
  Heart,
  Stethoscope,
  Sparkles,
  ArrowRight,
  Pill,
  Play,
  MessageSquare,
  X,
  BookOpen,
  ShieldAlert,
} from 'lucide-react';
import { DISEASES_DATABASE, DISEASE_CATEGORIES } from '../data/healthData';

interface HomeDashboardProps {
  onNavigate: (page: string, subParam?: string) => void;
  onSearchSubmit: (query: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ onNavigate, onSearchSubmit }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [demoOpen, setDemoOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit(searchQuery.trim());
      onNavigate('ai-chat');
    }
  };

  const quickSymptoms = [
    'Headache',
    'Mujhe bukhar hai',
    'Stomach Pain',
    'Cough & Cold',
    'Acid Reflux',
  ];

  const featuredDiseases = DISEASES_DATABASE.slice(0, 4);

  return (
    <div className="bg-[#06070b] text-slate-100 pb-20">
      {/* FULL-BLEED HERO STAGE MATCHING REFERENCE IMAGE EXACTLY */}
      <section className="relative w-full overflow-hidden border-b border-white/10">
        <div className="relative max-w-[1440px] mx-auto min-h-[580px] lg:min-h-[670px] flex flex-col justify-between">
          {/* Desktop Seamless Backdrop Composition using User Reference Artwork */}
          <div className="hidden lg:block absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src="/assets/aistudio/image_c5d5c76b.png"
              alt="AI Doctor beside glowing body and heart medical holograms"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {/* Mask top bar area of reference so only our live interactive header renders */}
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#06070b] from-35% via-[#06070b]/80 to-transparent" />
            {/* Mask left text/button area of reference completely into dark obsidian while revealing body hologram, ECG & doctor cleanly */}
            <div
              className="absolute inset-y-0 left-0 w-[56%]"
              style={{
                background:
                  'linear-gradient(90deg, #06070b 0%, #06070b 71%, rgba(6,7,11,0.92) 82%, rgba(6,7,11,0) 100%)',
              }}
            />
            {/* Mask bottom 4-card area of reference so our live interactive cards render cleanly */}
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#06070b] from-50% via-[#06070b]/92 via-78% to-transparent" />
            {/* Subtle golden horizon rim glow matching bottom edge of mockup */}
            <div className="absolute inset-x-0 bottom-32 h-px bg-gradient-to-r from-amber-400/50 via-cyan-400/35 to-amber-400/55" />
          </div>

          {/* Mobile / Tablet Ambient Glows */}
          <div className="lg:hidden absolute inset-0 pointer-events-none">
            <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl" />
            <div className="absolute top-1/3 right-0 w-72 h-72 rounded-full bg-sky-500/15 blur-3xl" />
          </div>

          {/* Foreground Interactive Hero Content */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 lg:px-8 pt-10 lg:pt-16 pb-8 flex-1 flex flex-col justify-between gap-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end flex-1">
              {/* Left Hero Copy & CTAs */}
              <div className="lg:col-span-6 space-y-6 pb-2 lg:pb-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs font-medium shadow-[0_0_20px_rgba(251,191,36,0.12)]">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Your Personal AI Health Assistant</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-extrabold tracking-tight leading-[1.05]">
                  <span className="block text-white">Meet Your</span>
                  <span className="block bg-gradient-to-b from-[#fff0a8] via-[#f7c54e] to-[#de941e] bg-clip-text text-transparent">
                    AI Doctor
                  </span>
                </h1>

                <p className="text-slate-200/95 text-base md:text-lg leading-relaxed max-w-md">
                  Get instant medical advice, check symptoms, and take care of your health — anytime, anywhere.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-chat')}
                    className="px-7 py-3.5 rounded-full bg-gradient-to-b from-[#ffe28a] via-[#f6be3d] to-[#df941a] hover:brightness-105 text-slate-950 font-bold text-sm shadow-[0_0_30px_rgba(246,190,61,0.48)] transition-all inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-4 h-4 fill-slate-950" />
                    <span>Start Chat</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="px-7 py-3.5 rounded-full bg-[#0a0c12]/90 hover:bg-[#131724] text-white font-semibold text-sm border border-amber-400/50 hover:border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.16)] transition-all inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Play className="w-4 h-4 fill-amber-100 text-amber-100" />
                    <span>Watch Demo</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Interactive Hologram Panel matching reference right card */}
              <div className="lg:col-span-6 flex flex-col items-end justify-end">
                {/* Mobile visual preview without duplicating desktop text */}
                <div className="lg:hidden relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-sky-400/30 mb-4 bg-[#080c16]">
                  <img
                    src="/assets/aistudio/image_c5d5c76b.png"
                    alt="AI Doctor visual preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[74%_24%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06070b] via-transparent to-transparent" />
                </div>

                {/* Translucent Blue Hologram Action Box matching the right-bottom widget */}
                <div className="w-full sm:w-64 lg:w-[230px] xl:w-[250px] lg:mb-4 rounded-2xl bg-[#09182e]/82 backdrop-blur-md border border-sky-400/45 shadow-[0_0_30px_rgba(56,189,248,0.22)] divide-y divide-sky-400/15 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onNavigate('symptom-checker')}
                    className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-sky-400/15 transition-colors cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-sky-400/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                      <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-white group-hover:text-sky-200 whitespace-nowrap">
                      Check Symptoms
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('medicine-guide')}
                    className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-sky-400/15 transition-colors cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-sky-400/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                      <Pill className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-white group-hover:text-sky-200 leading-tight">
                      Get Treatment Advice
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('food-nutrition')}
                    className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-sky-400/15 transition-colors cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-sky-400/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-white group-hover:text-sky-200 whitespace-nowrap">
                      Stay Healthy
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom 4 Obsidian-Gold Feature Cards matching the reference bottom bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
              <button
                type="button"
                onClick={() => onNavigate('ai-chat')}
                className="group p-4 lg:p-5 rounded-2xl bg-[#101219]/92 hover:bg-[#161923] border border-amber-400/25 hover:border-amber-400/60 shadow-[0_8px_30px_rgba(0,0,0,0.65)] transition-all cursor-pointer flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white group-hover:text-amber-200">Instant Diagnosis</div>
                  <div className="text-xs text-slate-400">Fast AI symptom insights</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('disease-library')}
                className="group p-4 lg:p-5 rounded-2xl bg-[#101219]/92 hover:bg-[#161923] border border-amber-400/25 hover:border-amber-400/60 shadow-[0_8px_30px_rgba(0,0,0,0.65)] transition-all cursor-pointer flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white group-hover:text-amber-200">Trusted & Reliable</div>
                  <div className="text-xs text-slate-400">Medically reviewed guides</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ai-chat')}
                className="group p-4 lg:p-5 rounded-2xl bg-[#101219]/92 hover:bg-[#161923] border border-amber-400/25 hover:border-amber-400/60 shadow-[0_8px_30px_rgba(0,0,0,0.65)] transition-all cursor-pointer flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <span className="text-[11px] font-extrabold tracking-tight tabular-nums">24/7</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-white group-hover:text-amber-200">24/7 Available</div>
                  <div className="text-xs text-slate-400">Multilingual support</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('medicine-guide')}
                className="group p-4 lg:p-5 rounded-2xl bg-[#101219]/92 hover:bg-[#161923] border border-amber-400/25 hover:border-amber-400/60 shadow-[0_8px_30px_rgba(0,0,0,0.65)] transition-all cursor-pointer flex items-center gap-4 text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Heart className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white group-hover:text-amber-200">Better Health</div>
                  <div className="text-xs text-slate-400">For a Better You</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD: Quick Search, Tools & Health Library */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-12 space-y-14">
        {/* Quick AI Search & Tool Access */}
        <section className="rounded-3xl bg-[#0c0e15] border border-white/10 p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">
                Ask Any Health Question in English, Roman Urdu, اردو, or हिन्दी
              </h2>
              <p className="text-slate-400 text-xs md:text-sm mt-1">
                Describe your symptom, pain, or medicine question for immediate educational guidance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('emergency-guide')}
              className="self-start md:self-auto px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-4 h-4" />
              Emergency Guide
            </button>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type symptom or medicine (e.g. Mujhe sar mein dard hai, Tylenol, Diabetes)..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#06070b] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-4 rounded-2xl bg-gradient-to-b from-[#ffe28a] via-[#f6be3d] to-[#df941a] hover:brightness-105 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Ask AI Doctor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Common searches:</span>
            {quickSymptoms.map((symptom) => (
              <button
                key={symptom}
                type="button"
                onClick={() => {
                  setSearchQuery(symptom);
                  onSearchSubmit(symptom);
                  onNavigate('ai-chat');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-amber-400/15 text-slate-300 hover:text-amber-200 border border-white/10 transition-colors cursor-pointer"
              >
                {symptom}
              </button>
            ))}
          </div>
        </section>

        {/* Explore Health Categories */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Explore Health Categories</h2>
              <p className="text-slate-400 text-xs mt-1">Browse conditions organized by medical specialty</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('disease-library')}
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              View all categories <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {DISEASE_CATEGORIES.slice(0, 12).map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onNavigate('disease-library', category)}
                className="p-4 rounded-2xl bg-[#0c0e15] border border-white/10 hover:border-amber-400/45 hover:bg-[#121622] transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-2.5 group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-400/10 text-amber-300 flex items-center justify-center group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                  <Heart className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-slate-200 line-clamp-2">{category}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Featured Health Conditions */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Featured Health Conditions</h2>
              <p className="text-slate-400 text-xs mt-1">Medically reviewed guides and OTC medication resources</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('medicine-guide')}
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              Medicine Discovery <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredDiseases.map((disease) => (
              <button
                key={disease.id}
                type="button"
                onClick={() => onNavigate('disease-library', disease.category)}
                className="p-6 rounded-2xl bg-[#0c0e15] border border-white/10 hover:border-amber-400/45 hover:bg-[#121622] transition-all cursor-pointer flex flex-col justify-between space-y-4 text-left"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-amber-300/90 font-medium">
                    <span>{disease.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400">{disease.severity}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{disease.name}</h3>
                  <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">{disease.summary}</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-amber-300 font-semibold w-full">
                  <span>Read full guide</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Watch Demo Modal */}
      {demoOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDemoOpen(false)}
        >
          <div
            className="max-w-lg w-full rounded-3xl bg-[#0e111a] border border-amber-400/35 p-6 md:p-8 space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">How AI Doctor Works</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Instant multilingual healthcare guidance & verified OTC reference
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                aria-label="Close demo"
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#07090e] border border-white/10 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">01. Ask in Any Language</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Type or speak in English, Roman Urdu (e.g. &ldquo;Mujhe bukhar hai&rdquo;), اردو, or हिन्दी.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#07090e] border border-white/10 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-sky-400/15 text-sky-300 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">02. Structured Safety Guidance</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Review possible causes, home-care steps, red-flag warning signs, and when to visit a doctor.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#07090e] border border-white/10 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">03. Verified OTC Medicine Catalog</div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Inspect official FDA/DailyMed packaging photos, active ingredients, and safety precautions.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoOpen(false);
                  onNavigate('ai-chat');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#ffe28a] via-[#f6be3d] to-[#df941a] text-slate-950 text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <span>Start Live Chat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
