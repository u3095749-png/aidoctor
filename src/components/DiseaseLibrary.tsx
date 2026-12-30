import React, { useState } from 'react';
import { Search, BookOpen, Heart, ArrowRight, X, AlertTriangle, CheckCircle2, Bookmark, Check, Utensils } from 'lucide-react';
import { DISEASES_DATABASE, DISEASE_CATEGORIES, DiseaseInfo } from '../data/healthData';
import { saveGuide, getSavedGuides } from '../utils/storage';

interface DiseaseLibraryProps {
  initialCategory?: string;
  onNavigate: (page: string) => void;
}

export const DiseaseLibrary: React.FC<DiseaseLibraryProps> = ({ initialCategory, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeDisease, setActiveDisease] = useState<DiseaseInfo | null>(null);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  const filteredDiseases = DISEASES_DATABASE.filter(disease => {
    const matchesCategory = selectedCategory === 'All' || disease.category === selectedCategory;
    const matchesSearch = disease.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          disease.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          disease.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSaveGuide = (disease: DiseaseInfo) => {
    saveGuide({
      title: disease.name,
      category: disease.category,
      summary: disease.summary,
      type: 'disease'
    });
    setSavedStatus(prev => ({ ...prev, [disease.id]: true }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <BookOpen className="w-4 h-4" />
          Complete Medical Information Database
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Disease & Condition Library</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Explore comprehensive, medically reviewed guides covering causes, symptoms, warning signs, treatments, and prevention across 19 medical specialties.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search diseases, symptoms, or medical conditions..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm md:text-base font-medium focus:outline-none focus:ring-4 focus:ring-cyan-500/30 shadow-xs"
          />
        </div>

        {/* Categories Horizontal Scroll / Grid */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'All' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            All Categories ({DISEASES_DATABASE.length})
          </button>
          {DISEASE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Disease Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDiseases.map((disease) => (
          <div
            key={disease.id}
            onClick={() => setActiveDisease(disease)}
            className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-blue-400 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700">
                  {disease.category}
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  disease.severity === 'Serious' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {disease.severity}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {disease.name}
              </h3>
              <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">
                {disease.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>Read complete medical guide</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}

        {filteredDiseases.length === 0 && (
          <div className="col-span-full py-16 text-center space-y-3 bg-white rounded-2xl border border-slate-200">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800">No matching conditions found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your search query or selecting a different category.</p>
          </div>
        )}
      </div>

      {/* Disease Detail Modal */}
      {activeDisease && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b pb-4 sticky top-0 bg-white z-10">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-100 text-blue-800">
                  {activeDisease.category}
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                  {activeDisease.name}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSaveGuide(activeDisease)}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                  title="Save Guide"
                >
                  {savedStatus[activeDisease.id] ? <Check className="w-5 h-5 text-emerald-600" /> : <Bookmark className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setActiveDisease(null)}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content Sections */}
            <div className="space-y-6 text-sm text-slate-700">
              {/* Detailed Explanation */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 text-base uppercase tracking-wider text-xs">Detailed Explanation</h3>
                <p className="leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">{activeDisease.explanation}</p>
              </div>

              {/* Causes & Symptoms Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Possible Causes</h3>
                  <ul className="list-disc list-inside space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {activeDisease.causes.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Common Symptoms</h3>
                  <div className="flex flex-wrap gap-1.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {activeDisease.symptoms.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-800 text-xs font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Warning Signs */}
              <div className="space-y-2 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
                <h3 className="font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Warning Signs & Red Flags
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {activeDisease.warningSigns.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>

              {/* Complications */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Possible Complications</h3>
                <ul className="list-disc list-inside space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {activeDisease.complications.map((comp, i) => <li key={i}>{comp}</li>)}
                </ul>
              </div>

              {/* Treatments & Home Care */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Treatment Approaches</h3>
                  <ul className="list-disc list-inside space-y-1 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                    {activeDisease.treatments.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Home-Care Instructions</h3>
                  <ul className="list-disc list-inside space-y-1 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                    {activeDisease.homeCare.map((h, i) => <li key={i}>{h}</li>)}
                  </ul>
                </div>
              </div>

              {/* Prevention */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Prevention Methods</h3>
                <ul className="list-disc list-inside space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {activeDisease.prevention.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>

              {/* Food & Nutrition Guide for Condition */}
              {activeDisease.diet && (
                <div className="space-y-4 p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-emerald-950">
                  <h3 className="font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-emerald-600" />
                    Dietary Guide: What to Eat & Avoid
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-bold block mb-1 text-emerald-800">Recommended Foods:</span>
                      <ul className="list-disc list-inside space-y-0.5">
                        {activeDisease.diet.eat.map((e, i) => <li key={i}>{e}</li>)}
                      </ul>
                    </div>
                    <div>
                      <span className="font-bold block mb-1 text-rose-800">Foods to Avoid:</span>
                      <ul className="list-disc list-inside space-y-0.5">
                        {activeDisease.diet.avoid.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* When to Visit a Doctor */}
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-950">
                <h3 className="font-bold uppercase tracking-wider text-xs mb-1">When to Visit a Doctor</h3>
                <ul className="list-disc list-inside space-y-1">
                  {activeDisease.whenToDoctor.map((doc, i) => <li key={i}>{doc}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
