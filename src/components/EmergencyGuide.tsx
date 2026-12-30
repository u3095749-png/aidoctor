import React from 'react';
import { ShieldAlert, AlertTriangle, PhoneCall, CheckCircle2 } from 'lucide-react';
import { EMERGENCY_GUIDELINES } from '../data/healthData';

interface EmergencyGuideProps {
  onNavigate: (page: string) => void;
}

export const EmergencyGuide: React.FC<EmergencyGuideProps> = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-900 via-red-900 to-rose-950 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-rose-300 text-xs font-semibold">
          <ShieldAlert className="w-4 h-4" />
          Urgent Medical Emergency Protocols
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Emergency Health Guide</h1>
        <p className="text-rose-100 text-sm md:text-base max-w-2xl">
          Recognize critical red-flag symptoms and know the exact actions to take when medical emergencies arise.
        </p>
      </div>

      {/* Call 911 Banner */}
      <div className="bg-rose-600 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-xs uppercase tracking-wider font-bold text-rose-200">Immediate Action Required</span>
          <h2 className="text-2xl md:text-3xl font-extrabold">If you are experiencing a life-threatening emergency:</h2>
          <p className="text-rose-100 text-sm">Call your local emergency number (911, 112, or local ambulance) immediately or go to the nearest emergency room.</p>
        </div>
        <div className="px-8 py-5 bg-white text-rose-700 font-extrabold rounded-2xl shadow-lg flex items-center gap-3 text-xl shrink-0">
          <PhoneCall className="w-7 h-7 text-rose-600 animate-pulse" />
          <span>Call 911 / 112</span>
        </div>
      </div>

      {/* Emergency Warning Signs */}
      <div className="bg-white rounded-3xl border border-rose-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Critical Emergency Warning Signs</h2>
            <p className="text-slate-600 text-xs">Seek immediate professional care if any of these are present</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EMERGENCY_GUIDELINES.emergencySigns.map((sign, i) => (
            <div key={i} className="flex items-start gap-3 bg-rose-50/60 p-4 rounded-2xl border border-rose-100 text-sm text-rose-950">
              <span className="w-6 h-6 rounded-full bg-rose-200 text-rose-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span className="font-medium">{sign}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Emergency Actions */}
      <div className="bg-white rounded-3xl border border-blue-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">What to Do While Waiting for Help</h2>
            <p className="text-slate-600 text-xs">Safe practices during emergency response</p>
          </div>
        </div>

        <ul className="space-y-3">
          {EMERGENCY_GUIDELINES.actions.map((action, i) => (
            <li key={i} className="flex items-start gap-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-100 text-sm text-blue-950">
              <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <span className="font-medium">{action}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
