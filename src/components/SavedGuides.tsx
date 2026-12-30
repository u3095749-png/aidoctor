import React, { useState, useEffect } from 'react';
import { Bookmark, Trash2, ArrowRight, BookOpen, ExternalLink } from 'lucide-react';
import { getSavedGuides, removeSavedGuide, SavedGuide } from '../utils/storage';

interface SavedGuidesProps {
  onNavigate: (page: string) => void;
}

export const SavedGuides: React.FC<SavedGuidesProps> = ({ onNavigate }) => {
  const [guides, setGuides] = useState<SavedGuide[]>([]);

  useEffect(() => {
    setGuides(getSavedGuides());
  }, []);

  const handleDelete = (id: string) => {
    removeSavedGuide(id);
    setGuides(getSavedGuides());
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <Bookmark className="w-4 h-4" />
          Saved Health Information & Bookmarks
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Saved Health Guides</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Quickly access diseases, conditions, and medicine guides you have bookmarked for future reference.
        </p>
      </div>

      {guides.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
          <Bookmark className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-xl font-bold text-slate-800">No saved guides yet</h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            When browsing the Disease Library or AI Doctor chat, click "Save Guide" to bookmark important health information here.
          </p>
          <button
            onClick={() => onNavigate('disease-library')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md cursor-pointer inline-flex items-center gap-2"
          >
            Explore Disease Library
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((guide) => (
            <div
              key={guide.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700">
                    {guide.category}
                  </span>
                  <span className="text-xs text-slate-400">{guide.dateAdded}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{guide.title}</h3>
                <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">{guide.summary}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onNavigate(guide.type === 'medicine' ? 'medicine-guide' : 'disease-library')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  View full details
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(guide.id)}
                  className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
