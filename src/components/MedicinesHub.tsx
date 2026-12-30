import React, { useState, useEffect } from 'react';
import { Pill } from 'lucide-react';
import { MedicineDiscovery } from './MedicineDiscovery';
import { MedicineGuide } from './MedicineGuide';
import type { MedicineCategoryFilter } from '../data/medicineCatalog';

interface MedicinesHubProps {
  initialParam?: string;
  onNavigate: (page: string) => void;
}

type HubTab = 'discovery' | 'reference';

function parseParam(param?: string): { tab: HubTab; category: MedicineCategoryFilter } {
  if (!param) return { tab: 'discovery', category: 'all' };
  const p = param.toLowerCase();
  if (p === 'reference') return { tab: 'reference', category: 'all' };
  if (p === 'syrups') return { tab: 'discovery', category: 'syrups' };
  if (p === 'tablets') return { tab: 'discovery', category: 'tablets' };
  return { tab: 'discovery', category: 'all' };
}

export const MedicinesHub: React.FC<MedicinesHubProps> = ({ initialParam, onNavigate }) => {
  const initial = parseParam(initialParam);
  const [activeTab, setActiveTab] = useState<HubTab>(initial.tab);
  const [discoveryCategory, setDiscoveryCategory] = useState<MedicineCategoryFilter>(
    initial.category,
  );

  useEffect(() => {
    const parsed = parseParam(initialParam);
    setActiveTab(parsed.tab);
    setDiscoveryCategory(parsed.category);
  }, [initialParam]);

  return (
    <div className="space-y-6 pb-16">
      {/* Unified Header */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-6 md:p-8 rounded-3xl text-white shadow-lg flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold">
            <Pill className="w-4 h-4" />
            <span>OTC Product Discovery &amp; Reference</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            {activeTab === 'discovery' ? 'Medicine Discovery' : 'Medicine Reference Guide'}
          </h1>
          <p className="text-blue-100 text-sm md:text-base leading-relaxed">
            {activeTab === 'discovery'
              ? 'Browse real over-the-counter syrups and tablets with official packaging photos, active ingredients, strengths, and manufacturer details.'
              : 'Review common drug categories, side effects, interactions, and special population safety guidance.'}
          </p>
        </div>

        {/* Clean Segmented Tab Switch */}
        <div
          role="tablist"
          aria-label="Medicines section views"
          className="inline-flex items-center gap-1 p-1 bg-white/10 backdrop-blur-xs rounded-xl shrink-0 self-start md:self-auto"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'discovery'}
            onClick={() => setActiveTab('discovery')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'discovery'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-blue-100 hover:text-white'
            }`}
          >
            Product Discovery
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'reference'}
            onClick={() => setActiveTab('reference')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'reference'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-blue-100 hover:text-white'
            }`}
          >
            Drug Reference
          </button>
        </div>
      </div>

      {activeTab === 'discovery' ? (
        <MedicineDiscovery initialCategory={discoveryCategory} />
      ) : (
        <MedicineGuide embedded onNavigate={onNavigate} />
      )}
    </div>
  );
};
