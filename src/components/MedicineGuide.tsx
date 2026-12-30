import React, { useState } from 'react';
import { Pill, Search, ShieldAlert, AlertTriangle, ArrowRight, X, Bookmark, Check } from 'lucide-react';
import { MEDICINES_DATABASE, MedicineInfo } from '../data/healthData';
import { saveGuide } from '../utils/storage';

interface MedicineGuideProps {
  onNavigate: (page: string) => void;
  embedded?: boolean;
}

export const MedicineGuide: React.FC<MedicineGuideProps> = ({ embedded = false }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMedicine, setActiveMedicine] = useState<MedicineInfo | null>(null);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  const filteredMedicines = MEDICINES_DATABASE.filter(med => 
    med.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    med.brandNames.some(b => b.toLowerCase().includes(searchQuery.toLowerCase())) ||
    med.uses.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveMedicine = (med: MedicineInfo) => {
    saveGuide({
      title: med.genericName,
      category: med.category,
      summary: med.uses,
      type: 'medicine'
    });
    setSavedStatus(prev => ({ ...prev, [med.id]: true }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      {!embedded && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
            <Pill className="w-4 h-4" />
            Comprehensive Medicine & OTC Information
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Medicine Information Guide</h1>
          <p className="text-blue-100 text-sm md:text-base max-w-2xl">
            Educational reference on commonly used medications, generic names, brand names, side effects, interactions, and critical population warnings.
          </p>
        </div>
      )}

      {/* Dosing & Prescription Disclaimer Notice */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex items-start gap-4 text-amber-950 shadow-sm">
        <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm space-y-1">
          <span className="font-bold block">Important Medication Safety Notice</span>
          This guide is for educational purposes only. We do not generate personalized medicine dosages or prescribe prescription drugs. Dosage depends strictly on age, weight, medical history, and product labels. Always consult a licensed clinician or pharmacist.
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by generic name, brand name (e.g. Tylenol, Ibuprofen), or category..."
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm md:text-base font-medium focus:outline-none focus:ring-4 focus:ring-cyan-500/30 shadow-xs"
        />
      </div>

      {/* Medicine Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMedicines.map((med) => (
          <div
            key={med.id}
            onClick={() => setActiveMedicine(med)}
            className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-indigo-400 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                  {med.category}
                </span>
                <span className="text-xs text-slate-500 font-medium">{med.forms[0]}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {med.genericName}
              </h3>
              <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">
                {med.uses}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {med.brandNames.map((brand, i) => (
                  <span key={i} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                    {brand}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
              <span>View complete drug profile</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>

      {/* Medicine Detail Modal */}
      {activeMedicine && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b pb-4 sticky top-0 bg-white z-10">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-100 text-indigo-800">
                  {activeMedicine.category}
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                  {activeMedicine.genericName}
                </h2>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-xs text-slate-500 font-medium">Brands:</span>
                  {activeMedicine.brandNames.map((b, i) => (
                    <span key={i} className="text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSaveMedicine(activeMedicine)}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition-colors cursor-pointer"
                  title="Save Guide"
                >
                  {savedStatus[activeMedicine.id] ? <Check className="w-5 h-5 text-emerald-600" /> : <Bookmark className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setActiveMedicine(null)}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Sections */}
            <div className="space-y-6 text-sm text-slate-700">
              <div>
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Common Uses</h3>
                <p className="bg-slate-50 p-4 rounded-xl border border-slate-200 leading-relaxed">{activeMedicine.uses}</p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Available Forms</h3>
                <div className="flex flex-wrap gap-2">
                  {activeMedicine.forms.map((f, i) => (
                    <span key={i} className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-800 text-xs font-medium">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Common Side Effects</h3>
                  <ul className="list-disc list-inside space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {activeMedicine.sideEffects.map((se, i) => <li key={i}>{se}</li>)}
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Who Should Avoid It</h3>
                  <ul className="list-disc list-inside space-y-1 bg-rose-50/50 p-4 rounded-xl border border-rose-100 text-rose-950">
                    {activeMedicine.avoidFor.map((av, i) => <li key={i}>{av}</li>)}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Drug Interactions</h3>
                <p className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 text-amber-950">{activeMedicine.interactions.join(', ')}</p>
              </div>

              {/* Special Warnings Section */}
              <div className="space-y-3 p-5 rounded-2xl bg-blue-50/70 border border-blue-200 text-blue-950">
                <h3 className="font-bold text-xs uppercase tracking-wider">Special Population Warnings</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-bold block mb-0.5 text-blue-900">Children & Infants:</span>
                    <p>{activeMedicine.specialWarnings.children}</p>
                  </div>
                  <div>
                    <span className="font-bold block mb-0.5 text-blue-900">Pregnancy & Breastfeeding:</span>
                    <p>{activeMedicine.specialWarnings.pregnancy}</p>
                  </div>
                  <div>
                    <span className="font-bold block mb-0.5 text-blue-900">Elderly Patients:</span>
                    <p>{activeMedicine.specialWarnings.elderly}</p>
                  </div>
                  <div>
                    <span className="font-bold block mb-0.5 text-blue-900">Kidney & Liver Function:</span>
                    <p>{activeMedicine.specialWarnings.kidneyLiver}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
