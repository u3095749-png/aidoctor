import React, { useState } from 'react';
import { Activity, ShieldAlert, AlertTriangle, ArrowRight, CheckCircle2, RefreshCw, HelpCircle, Heart } from 'lucide-react';
import { PAIN_CONDITIONS, EMERGENCY_GUIDELINES } from '../data/healthData';
import { addHealthHistory } from '../utils/storage';

interface SymptomCheckerProps {
  onNavigate: (page: string) => void;
}

export const SymptomChecker: React.FC<SymptomCheckerProps> = ({ onNavigate }) => {
  const [selectedPain, setSelectedPain] = useState<string>('Headache');
  const [duration, setDuration] = useState<string>('Less than 24 hours');
  const [severity, setSeverity] = useState<string>('Moderate');
  const [character, setCharacter] = useState<string>('Throbbing or pulsing');
  const [additionalSymptoms, setAdditionalSymptoms] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const painLocations = [
    "Headache", "Toothache", "Stomach Pain", "Chest Pain", "Back Pain", 
    "Neck Pain", "Knee Pain", "Joint Pain", "Muscle Pain", "Ear Pain", 
    "Eye Pain", "Throat Pain", "Menstrual Pain", "Body Pain", "Abdominal Pain"
  ];

  const symptomCheckboxes = [
    "Nausea or Vomiting", "Dizziness or Lightheadedness", "Fever or Chills", 
    "Shortness of Breath", "Fatigue", "Numbness or Tingling", "Stiff Neck"
  ];

  const toggleSymptom = (symptom: string) => {
    setAdditionalSymptoms(prev => 
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const handleAnalyzePain = (e: React.FormEvent) => {
    e.preventDefault();

    const isChestPain = selectedPain === 'Chest Pain';
    const isSevere = severity === 'Severe' || additionalSymptoms.includes('Shortness of Breath');
    const isEmergency = isChestPain || (isSevere && (selectedPain === 'Headache' || selectedPain === 'Abdominal Pain'));

    const matchedCondition = PAIN_CONDITIONS.find(p => p.title.toLowerCase().includes(selectedPain.toLowerCase()));

    const result = {
      title: selectedPain,
      isEmergency,
      severity,
      duration,
      possibleCauses: matchedCondition ? matchedCondition.possibleCauses : [
        "Muscle tension or strain",
        "Inflammation or irritation",
        "Environmental or dietary factors",
        "Stress or fatigue"
      ],
      homeCare: matchedCondition ? matchedCondition.homeCare : [
        "Rest in a comfortable position",
        "Apply appropriate hot or cold compresses",
        "Stay well-hydrated with water"
      ],
      nextSteps: isEmergency ? [
        "CRITICAL: Call emergency services (911 / emergency number) immediately.",
        "Do not delay seeking professional medical attention.",
        "Remain calm and avoid physical exertion."
      ] : [
        "Monitor symptoms over the next 24 to 48 hours.",
        "Consult a primary care physician if pain persists or worsens.",
        "Avoid self-prescribing strong medications without professional guidance."
      ]
    };

    setAnalysisResult(result);
    addHealthHistory({
      type: 'pain',
      title: `Pain Assessment: ${selectedPain} (${severity})`
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <Activity className="w-4 h-4" />
          Interactive Symptom & Pain Checker
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Find My Pain & Assessment</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Answer a few guided questions regarding your discomfort to understand potential causes, home care, and when to seek medical attention.
        </p>
      </div>

      {/* Emergency Warning Notice */}
      <div className="bg-rose-50 border border-rose-300 rounded-2xl p-5 flex items-start gap-4 text-rose-950 shadow-sm">
        <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
        <div className="text-sm space-y-1">
          <span className="font-bold block">Emergency Warning Signs</span>
          Chest pain, breathing difficulty, sudden weakness, stroke symptoms, severe allergic reactions, and sudden severe headaches must trigger immediate emergency medical care, not ordinary home treatment.
        </div>
      </div>

      {!analysisResult ? (
        <form onSubmit={handleAnalyzePain} className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-8">
          {/* Question 1: Pain Location */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              1. Where exactly is the pain or discomfort located?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {painLocations.map((loc) => (
                <button
                  type="button"
                  key={loc}
                  onClick={() => setSelectedPain(loc)}
                  className={`p-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer text-center ${
                    selectedPain === loc 
                      ? 'bg-cyan-500 text-slate-950 border-cyan-600 shadow-md font-bold' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2: Duration */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              2. How long have you had this pain?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['Less than 24 hours', '1 to 3 days', '3 to 7 days', 'More than a week'].map((dur) => (
                <button
                  type="button"
                  key={dur}
                  onClick={() => setDuration(dur)}
                  className={`p-3 rounded-xl text-xs font-medium transition-all border cursor-pointer text-center ${
                    duration === dur 
                      ? 'bg-blue-600 text-white border-blue-700 shadow-xs' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3: Severity */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              3. Is the pain mild, moderate, or severe?
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { level: 'Mild', desc: 'Noticeable but does not disrupt daily tasks' },
                { level: 'Moderate', desc: 'Interferes somewhat with daily activities' },
                { level: 'Severe', desc: 'Debilitating; unable to function normally' }
              ].map((item) => (
                <button
                  type="button"
                  key={item.level}
                  onClick={() => setSeverity(item.level)}
                  className={`p-4 rounded-xl transition-all border cursor-pointer text-left flex flex-col justify-between ${
                    severity === item.level 
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-md' 
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-bold text-sm mb-1">{item.level}</span>
                  <span className={`text-[11px] ${severity === item.level ? 'text-indigo-100' : 'text-slate-500'}`}>{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Question 4: Additional Symptoms */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              4. Are you experiencing any other symptoms? (Select all that apply)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {symptomCheckboxes.map((sym) => (
                <button
                  type="button"
                  key={sym}
                  onClick={() => toggleSymptom(sym)}
                  className={`p-3 rounded-xl text-xs font-medium transition-all border cursor-pointer flex items-center justify-between ${
                    additionalSymptoms.includes(sym) 
                      ? 'bg-blue-50 text-blue-900 border-blue-400 font-semibold' 
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{sym}</span>
                  <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                    additionalSymptoms.includes(sym) ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300'
                  }`}>
                    {additionalSymptoms.includes(sym) && '✓'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-base"
          >
            Analyze Symptoms & Pain
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className={`rounded-3xl p-8 border shadow-lg space-y-6 ${
            analysisResult.isEmergency ? 'bg-rose-50 border-rose-300 text-rose-950' : 'bg-white border-blue-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${
                  analysisResult.isEmergency ? 'bg-rose-600 text-white' : 'bg-cyan-500 text-slate-950'
                }`}>
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold opacity-75">Analysis Report</span>
                  <h2 className="text-2xl font-extrabold">{analysisResult.title} ({analysisResult.severity})</h2>
                </div>
              </div>
              <button
                onClick={() => setAnalysisResult(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Check Another Pain
              </button>
            </div>

            {analysisResult.isEmergency && (
              <div className="p-4 rounded-2xl bg-rose-600 text-white font-bold flex items-center gap-3 shadow-md">
                <ShieldAlert className="w-6 h-6 shrink-0" />
                <span>EMERGENCY ADVISORY: The combination of symptoms and severity reported requires immediate professional medical evaluation.</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">Possible Causes</h3>
                <ul className="space-y-2">
                  {analysisResult.possibleCauses.map((cause: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0"></span>
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">Recommended Home Care</h3>
                <ul className="space-y-2">
                  {analysisResult.homeCare.map((care: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                      <CheckCircle2 className="w-4 h-4 text-cyan-600 mt-0.5 shrink-0" />
                      <span>{care}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-700">Appropriate Next Steps</h3>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                {analysisResult.nextSteps.map((step: string, i: number) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
