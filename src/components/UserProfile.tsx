import React, { useState, useEffect } from 'react';
import { User, CheckCircle2, Shield, Heart } from 'lucide-react';
import { getUserProfile, saveUserProfile, UserProfile as UserProfileType } from '../utils/storage';

interface UserProfileProps {
  onNavigate: (page: string) => void;
}

export const UserProfile: React.FC<UserProfileProps> = () => {
  const [profile, setProfile] = useState<UserProfileType>(getUserProfile());
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveUserProfile(profile);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <User className="w-4 h-4" />
          Personal Health Profile & Safety Warnings
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your Health Profile</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Save your personal health details locally to display relevant safety warnings and contextual health guidance. (Stored only in your browser).
        </p>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-emerald-900 flex items-center gap-3 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold text-sm">Your health profile has been saved successfully in local storage.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-900">Your Name (Optional)</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="e.g., Alex Johnson"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-900">Age</label>
            <input
              type="text"
              value={profile.age}
              onChange={(e) => setProfile({ ...profile, age: e.target.value })}
              placeholder="e.g., 34"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">Gender</label>
          <select
            value={profile.gender}
            onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Prefer not to say">Prefer not to say</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">Known Allergies (Food, Drugs, Environmental)</label>
          <input
            type="text"
            value={profile.allergies}
            onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
            placeholder="e.g., Penicillin, Peanuts, Latex"
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">Existing Medical Conditions</label>
          <input
            type="text"
            value={profile.existingConditions}
            onChange={(e) => setProfile({ ...profile, existingConditions: e.target.value })}
            placeholder="e.g., Asthma, Hypertension, Type 2 Diabetes"
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-900">Current Medications</label>
          <input
            type="text"
            value={profile.currentMedications}
            onChange={(e) => setProfile({ ...profile, currentMedications: e.target.value })}
            placeholder="e.g., Metformin, Lisinopril, Daily multivitamin"
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-base"
          >
            Save Health Profile
          </button>
        </div>
      </form>
    </div>
  );
};
