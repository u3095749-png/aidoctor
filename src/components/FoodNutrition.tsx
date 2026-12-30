import React, { useState } from 'react';
import { Utensils, Search, CheckCircle2, XCircle, Droplets, Sparkles } from 'lucide-react';
import { NUTRITION_AND_FOOD_GUIDES } from '../data/healthData';

interface FoodNutritionProps {
  onNavigate: (page: string) => void;
}

export const FoodNutrition: React.FC<FoodNutritionProps> = () => {
  const [selectedCondition, setSelectedCondition] = useState<string>(NUTRITION_AND_FOOD_GUIDES[0].conditionId);

  const currentGuide = NUTRITION_AND_FOOD_GUIDES.find(g => g.conditionId === selectedCondition) || NUTRITION_AND_FOOD_GUIDES[0];

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-blue-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold">
          <Utensils className="w-4 h-4" />
          Condition-Specific Nutrition & Diet Guide
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Food & Nutrition Guide</h1>
        <p className="text-emerald-100 text-sm md:text-base max-w-2xl">
          Discover what to eat and what to avoid for specific health conditions, alongside daily hydration guidance and wholesome nutrition tips.
        </p>
      </div>

      {/* Condition Selector Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        {NUTRITION_AND_FOOD_GUIDES.map((guide) => (
          <button
            key={guide.conditionId}
            onClick={() => setSelectedCondition(guide.conditionId)}
            className={`px-5 py-3 rounded-2xl text-xs md:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
              selectedCondition === guide.conditionId
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {guide.conditionName}
          </button>
        ))}
      </div>

      {/* Main Guide Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* What to Eat */}
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b pb-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">What to Eat</h2>
              <p className="text-slate-600 text-xs">Recommended foods, vegetables, fruits & meals</p>
            </div>
          </div>

          <ul className="space-y-3">
            {currentGuide.eat.map((item, i) => (
              <li key={i} className="flex items-start gap-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 text-sm text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* What NOT to Eat */}
        <div className="bg-white rounded-3xl border border-rose-200 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b pb-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">What NOT to Eat</h2>
              <p className="text-slate-600 text-xs">Foods to limit, avoid, or restrict</p>
            </div>
          </div>

          <ul className="space-y-3">
            {currentGuide.avoid.map((item, i) => (
              <li key={i} className="flex items-start gap-3 bg-rose-50/50 p-4 rounded-2xl border border-rose-100 text-sm text-rose-950">
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Hydration & Nutritional Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Daily Hydration Guidance</h3>
          </div>
          <p className="text-slate-700 text-sm leading-relaxed">{currentGuide.hydration}</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Condition Nutritional Tip</h3>
          </div>
          <p className="text-slate-700 text-sm leading-relaxed">{currentGuide.tips}</p>
        </div>
      </div>
    </div>
  );
};
