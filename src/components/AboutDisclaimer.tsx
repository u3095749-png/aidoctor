import React from 'react';
import { Shield, BookOpen, AlertTriangle, Heart } from 'lucide-react';

interface AboutDisclaimerProps {
  onNavigate: (page: string) => void;
}

export const AboutDisclaimer: React.FC<AboutDisclaimerProps> = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <Shield className="w-4 h-4" />
          About MediPulse AI & Medical Disclaimer
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">About & Medical Disclaimer</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Learn about our mission to provide accessible, high-quality educational health information and our strict adherence to medical safety standards.
        </p>
      </div>

      {/* Mandatory Disclaimer Box */}
      <div className="bg-blue-50 border border-blue-300 rounded-3xl p-6 md:p-8 shadow-sm space-y-4 text-blue-950">
        <div className="flex items-center gap-3 border-b border-blue-200 pb-4">
          <AlertTriangle className="w-7 h-7 text-blue-600 shrink-0" />
          <h2 className="text-xl font-bold">Mandatory Medical Disclaimer</h2>
        </div>
        <p className="text-base md:text-lg font-semibold leading-relaxed">
          "This platform provides educational health information and is not a substitute for professional medical diagnosis, advice, or treatment."
        </p>
        <p className="text-sm text-blue-900 leading-relaxed">
          Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition. Never disregard professional medical advice or delay in seeking it because of something you have read on this platform.
        </p>
      </div>

      {/* About Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b pb-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">About MediPulse AI</h2>
            <p className="text-slate-600 text-xs">Empowering health literacy through intelligent educational guidance</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <p>
            MediPulse AI is designed to serve as an intelligent healthcare guide and educational assistant. We provide structured, searchable information regarding diseases, symptoms, pain causes, medications, nutrition, and home care.
          </p>
          <p>
            Our health information dataset is structured for educational purposes and requires regular professional medical review. We do not claim guaranteed cures, diagnose serious conditions with certainty, prescribe prescription medications, or recommend antibiotics without a clinician.
          </p>
          <p>
            All application data is stored locally in your browser to maintain your privacy and convenience, ensuring complete control over your health history and saved guides.
          </p>
        </div>
      </div>
    </div>
  );
};
