import React from 'react';
import { Heart, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { HOME_REMEDIES_GUIDE } from '../data/healthData';

interface HomeRemediesProps {
  onNavigate: (page: string) => void;
}

export const HomeRemedies: React.FC<HomeRemediesProps> = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-900 via-blue-900 to-indigo-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
          <Heart className="w-4 h-4" />
          Evidence-Based Self-Care & Home Remedies
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Home Remedies & Care Instructions</h1>
        <p className="text-teal-100 text-sm md:text-base max-w-2xl">
          Safe, medically approved self-care measures for minor everyday conditions, clearly distinguishing home care from professional medical treatment.
        </p>
      </div>

      {/* Remedies Cards */}
      <div className="space-y-6">
        {HOME_REMEDIES_GUIDE.map((remedy, index) => (
          <div key={index} className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 border-b pb-4">{remedy.condition}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Safe To Do */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  What You Can Safely Do
                </h3>
                <ul className="space-y-2">
                  {remedy.safeToDo.map((item, i) => (
                    <li key={i} className="text-sm bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-emerald-950">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* What to Avoid */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  What to Avoid
                </h3>
                <ul className="space-y-2">
                  {remedy.whatToAvoid.map((item, i) => (
                    <li key={i} className="text-sm bg-rose-50/50 p-3 rounded-xl border border-rose-100 text-rose-950">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Warning Signs */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Warning Signs (See Doctor)
                </h3>
                <ul className="space-y-2">
                  {remedy.warningSigns.map((item, i) => (
                    <li key={i} className="text-sm bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-amber-950 font-medium">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
