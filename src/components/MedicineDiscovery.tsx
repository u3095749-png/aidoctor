import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  AlertTriangle,
  X,
  Bookmark,
  Check,
  Building2,
  Package,
  ExternalLink,
  RefreshCw,
  ImageOff,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Stethoscope,
  ShieldAlert,
} from 'lucide-react';
import type {
  MedicineProduct,
  MedicineCategoryFilter,
  MedicinesApiResponse,
  MedicineDetailsResponse,
  MedicineSearchGuidance,
  MedicineSearchLanguage,
} from '../data/medicineCatalog';
import { saveGuide, getSavedGuides, addHealthHistory } from '../utils/storage';
import { safeFetchJson } from '../utils/api';

interface MedicineDiscoveryProps {
  initialCategory?: MedicineCategoryFilter;
}

const EXAMPLE_SEARCHES: Array<{ label: string; dir: 'ltr' | 'rtl' }> = [
  { label: 'Mujhe sar mein dard hai', dir: 'ltr' },
  { label: 'مجھے کھانسی ہو رہی ہے', dir: 'rtl' },
  { label: 'acid reflux', dir: 'ltr' },
  { label: 'diabetes', dir: 'ltr' },
  { label: 'Tylenol', dir: 'ltr' },
  { label: 'Robitussin', dir: 'ltr' },
];

const GUIDANCE_LABELS: Record<
  MedicineSearchLanguage,
  {
    badge: string;
    emergencyBadge: string;
    treatments: string;
    warnings: string;
    doctor: string;
    ingredientsPrefix: string;
    disclaimer: string;
    clearSearch: string;
  }
> = {
  en: {
    badge: 'Educational Medicine & Symptom Guidance',
    emergencyBadge: 'Urgent Safety Alert',
    treatments: 'Available OTC & Care Options',
    warnings: 'Safety Warnings & Precautions',
    doctor: 'When to See a Doctor or Pharmacist',
    ingredientsPrefix: 'Relevant OTC active ingredients',
    disclaimer:
      'Educational information only — not a substitute for a licensed pharmacist or doctor. Never start prescription medicines or unverified dosages without medical advice.',
    clearSearch: 'Clear search',
  },
  'roman-ur': {
    badge: 'Dawai aur Sehat ki Taleemi Rahnumai',
    emergencyBadge: 'Fori Medical Emergency Alert',
    treatments: 'Dastiyab OTC Dawaiyan aur Care Options',
    warnings: 'Zaroori Safety Warnings aur Ehtiyat',
    doctor: 'Doctor ya Pharmacist se Kab Milein',
    ingredientsPrefix: 'Mutaliqa OTC active ingredients',
    disclaimer:
      'Yeh sirf taleemi maloomat hain aur doctor ya pharmacist ke mashware ka mutabadil nahi hain. Kisi bhi dawai ki dose label ya doctor se pooch kar lein.',
    clearSearch: 'Search saaf karein',
  },
  ur: {
    badge: 'ادویات اور علامات کی تعلیمی رہنمائی',
    emergencyBadge: 'فوری طبی ایمرجنسی الرٹ',
    treatments: 'دستیاب OTC ادویات اور دیکھ بھال',
    warnings: 'اہم حفاظتی انتباہات اور احتیاط',
    doctor: 'ڈاکٹر یا فارماسسٹ سے کب رجوع کریں',
    ingredientsPrefix: 'متعلقہ OTC اجزاء',
    disclaimer:
      'یہ معلومات صرف تعلیمی مقصد کے لیے ہیں اور مستند ڈاکٹر یا فارماسسٹ کے مشورے کا متبادل نہیں ہیں۔',
    clearSearch: 'تلاش صاف کریں',
  },
  hi: {
    badge: 'दवा और स्वास्थ्य शैक्षिक मार्गदर्शन',
    emergencyBadge: 'तत्काल चिकित्सा चेतावनी',
    treatments: 'उपलब्ध OTC और देखभाल विकल्प',
    warnings: 'सुरक्षा चेतावनियाँ और सावधानियाँ',
    doctor: 'डॉक्टर या फार्मासिस्ट से कब मिलें',
    ingredientsPrefix: 'संबंधित OTC सक्रिय तत्व',
    disclaimer:
      'यह केवल शैक्षिक जानकारी है और डॉक्टर या फार्मासिस्ट की सलाह का विकल्प नहीं है।',
    clearSearch: 'खोज साफ़ करें',
  },
};

export const MedicineDiscovery: React.FC<MedicineDiscoveryProps> = ({
  initialCategory = 'all',
}) => {
  const [category, setCategory] = useState<MedicineCategoryFilter>(initialCategory);
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [products, setProducts] = useState<MedicineProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [sourceLabel, setSourceLabel] = useState('openFDA & NIH DailyMed');
  const [guidance, setGuidance] = useState<MedicineSearchGuidance | null>(null);
  const [matchedIngredients, setMatchedIngredients] = useState<string[]>([]);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [savedTitles, setSavedTitles] = useState<Record<string, boolean>>({});

  // Modal state
  const [selectedProduct, setSelectedProduct] = useState<MedicineProduct | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsData, setDetailsData] = useState<MedicineDetailsResponse | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [modalImageErrors, setModalImageErrors] = useState<Record<string, boolean>>({});

  const requestIdRef = useRef(0);

  // Sync saved status from localStorage on mount
  useEffect(() => {
    const existing = getSavedGuides();
    const map: Record<string, boolean> = {};
    for (const g of existing) {
      map[g.title] = true;
    }
    setSavedTitles(map);
  }, []);

  // Update category if parent passes a new initialCategory
  useEffect(() => {
    if (initialCategory) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveQuery(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchMedicines = useCallback(
    async (cat: MedicineCategoryFilter, query: string, skip = 0, append = false) => {
      const reqId = ++requestIdRef.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const params = new URLSearchParams({
          category: cat,
          limit: '12',
          skip: String(skip),
        });
        if (query) params.set('q', query);

        const result = await safeFetchJson<MedicinesApiResponse>(
          `/api/medicines?${params.toString()}`,
          {},
          { timeoutMs: 25000, contextLabel: 'medicine catalogue' },
        );

        if (reqId !== requestIdRef.current) return;

        if (!result.ok || !result.data) {
          throw new Error(result.error || 'Could not load verified medicine products.');
        }
        const data = result.data;

        if (data.source) setSourceLabel(data.source);
        if (!append) {
          setGuidance(data.guidance ?? null);
          setMatchedIngredients(Array.isArray(data.matchedIngredients) ? data.matchedIngredients : []);
        }
        setHasMore(Boolean(data.hasMore));
        setProducts((prev) => {
          if (!append) return data.products || [];
          const seen = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          for (const item of data.products || []) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              merged.push(item);
            }
          }
          return merged;
        });
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load the verified medicine catalogue. Please try again.',
        );
        if (!append) {
          setProducts([]);
          setGuidance(null);
          setMatchedIngredients([]);
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    void fetchMedicines(category, activeQuery, 0, false);
  }, [category, activeQuery, fetchMedicines]);

  // Escape key closes modal
  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  const handleOpenDetails = async (product: MedicineProduct) => {
    setSelectedProduct(product);
    setSelectedImageIdx(0);
    setDetailsData(null);
    setDetailsError(null);
    setDetailsLoading(true);
    setModalImageErrors({});

    addHealthHistory({
      type: 'medicine',
      title: `${product.name} (${product.category})`,
      itemId: product.id,
    });

    try {
      const result = await safeFetchJson<MedicineDetailsResponse>(
        `/api/medicines/details/${encodeURIComponent(product.setId)}`,
        {},
        { timeoutMs: 20000, contextLabel: 'medicine label service' },
      );
      if (!result.ok || !result.data) {
        throw new Error(result.error || 'Could not load full label details.');
      }
      setDetailsData(result.data);
    } catch (err) {
      setDetailsError(
        err instanceof Error ? err.message : 'Unable to fetch additional label information.',
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSaveProduct = (product: MedicineProduct) => {
    saveGuide({
      title: product.name,
      category: `${product.category} · ${product.brandName}`,
      summary:
        product.description ||
        `Verified OTC ${product.dosageForm.toLowerCase()} containing ${product.genericIngredient}.`,
      type: 'medicine',
    });
    setSavedTitles((prev) => ({ ...prev, [product.name]: true }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setActiveQuery('');
    setCategory('all');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setActiveQuery(trimmed);
    if (trimmed) {
      addHealthHistory({
        type: 'search',
        title: `Medicine search: ${trimmed}`,
      });
    }
  };

  const modalImages =
    detailsData && detailsData.images.length > 0
      ? detailsData.images
      : selectedProduct?.imageUrl
        ? [{ name: 'Official packaging', url: selectedProduct.imageUrl, officialUrl: selectedProduct.sourceUrl }]
        : [];

  const activeModalImage = modalImages[selectedImageIdx] ?? null;

  return (
    <div className="space-y-6">
      {/* Pharmacist Safety Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 md:p-5 flex items-start gap-3.5 text-amber-950">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs md:text-sm leading-relaxed space-y-1">
          <p className="font-semibold text-amber-950">
            Verified OTC Educational Catalogue — Not Medical Advice
          </p>
          <p className="text-amber-900">
            Product records, active ingredients, and packaging photos are fetched directly from
            official U.S. FDA (openFDA) and NIH DailyMed over-the-counter listings. Prescription
            medicines and personalized dosages are excluded. Always consult a licensed pharmacist or
            doctor and read the physical label before using any medicine.
          </p>
        </div>
      </div>

      {/* Search & Category Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by tablet, syrup, disease, pain, or symptom (English, Roman Urdu, اردو)..."
                aria-label="Search medicines by disease, pain, symptom, tablet, or syrup"
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveQuery('');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Interactive Category Segmented Filter */}
          <div
            role="tablist"
            aria-label="Filter medicines by category"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 overflow-x-auto"
          >
            {(
              [
                { id: 'all', label: 'All Products' },
                { id: 'syrups', label: 'Syrups' },
                { id: 'tablets', label: 'Tablets' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Search Examples & Source Attribution */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Try searching:</span>
            {EXAMPLE_SEARCHES.map((item) => (
              <button
                key={item.label}
                type="button"
                dir={item.dir}
                onClick={() => {
                  setSearchInput(item.label);
                  setActiveQuery(item.label);
                }}
                className="text-blue-700 hover:text-blue-900 hover:underline font-medium cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 whitespace-nowrap shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Source: {sourceLabel}</span>
          </div>
        </div>
      </div>

      {/* Localized Educational Guidance for Symptom, Pain, Disease & Multilingual Searches */}
      {!loading && !error && guidance && (
        <section
          aria-label="Educational medicine guidance"
          dir={guidance.language === 'ur' ? 'rtl' : 'ltr'}
          className={`rounded-2xl border p-5 md:p-6 space-y-4 ${
            guidance.isEmergency
              ? 'bg-rose-50/90 border-rose-300 text-rose-950'
              : 'bg-blue-50/60 border-blue-200 text-slate-900'
          }`}
        >
          {(() => {
            const labels = GUIDANCE_LABELS[guidance.language] || GUIDANCE_LABELS.en;
            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1.5">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        guidance.isEmergency ? 'text-rose-700' : 'text-blue-700'
                      }`}
                    >
                      {guidance.isEmergency ? (
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                      ) : (
                        <Stethoscope className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {guidance.isEmergency ? labels.emergencyBadge : labels.badge}
                      </span>
                    </div>
                    <h2 className="text-lg md:text-xl font-bold leading-snug">
                      {guidance.title}
                    </h2>
                  </div>

                  {!guidance.otcApplicable && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 self-start"
                    >
                      {labels.clearSearch}
                    </button>
                  )}
                </div>

                {guidance.summary && (
                  <p
                    className={`text-sm leading-relaxed ${
                      guidance.isEmergency ? 'text-rose-900' : 'text-slate-700'
                    }`}
                  >
                    {guidance.summary}
                  </p>
                )}

                {matchedIngredients.length > 0 && (
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {labels.ingredientsPrefix}:{' '}
                    </span>
                    <span dir="ltr" className="font-medium text-blue-800">
                      {matchedIngredients.join(' · ')}
                    </span>
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {guidance.treatmentOptions.length > 0 && (
                    <div className="bg-white/90 border border-slate-200/80 rounded-xl p-4 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                        {labels.treatments}
                      </h3>
                      <ul className="space-y-1.5 text-xs md:text-sm text-slate-700 leading-relaxed list-disc ps-4">
                        {guidance.treatmentOptions.map((opt, idx) => (
                          <li key={idx}>{opt}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(guidance.safetyWarnings.length > 0 || guidance.whenToSeeDoctor) && (
                    <div
                      className={`rounded-xl border p-4 space-y-3 ${
                        guidance.isEmergency
                          ? 'bg-white/95 border-rose-200 text-rose-950'
                          : 'bg-amber-50/80 border-amber-200 text-amber-950'
                      }`}
                    >
                      {guidance.safetyWarnings.length > 0 && (
                        <div className="space-y-1.5">
                          <h3 className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                            <span>{labels.warnings}</span>
                          </h3>
                          <ul className="space-y-1 text-xs md:text-sm leading-relaxed list-disc ps-4">
                            {guidance.safetyWarnings.map((warn, idx) => (
                              <li key={idx}>{warn}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {guidance.whenToSeeDoctor && (
                        <div className="pt-2 border-t border-amber-200/80 text-xs leading-relaxed">
                          <span className="font-bold block mb-0.5">{labels.doctor}:</span>
                          <p>{guidance.whenToSeeDoctor}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 pt-1">{labels.disclaimer}</p>
              </>
            );
          })()}
        </section>
      )}

      {/* Results Header */}
      {!loading && !error && (products.length > 0 || !guidance || guidance.otcApplicable) && (
        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-slate-900">{products.length}</span> verified{' '}
            {category === 'all' ? 'OTC products' : `OTC ${category}`}
            {activeQuery ? ` matching "${activeQuery}"` : ''}
          </p>
          {(activeQuery || category !== 'all') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 animate-pulse"
            >
              <div className="w-full aspect-[4/3] rounded-xl bg-slate-100" />
              <div className="space-y-2.5">
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
                <div className="h-5 w-4/5 bg-slate-200 rounded" />
                <div className="h-4 w-3/4 bg-slate-100 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-2/3 bg-slate-100 rounded" />
              </div>
              <div className="h-10 w-full bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Unable to load verified medicine listings
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void fetchMedicines(category, activeQuery, 0, false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Retry lookup
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (!guidance || guidance.otcApplicable) && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No verified OTC products found</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Try another symptom, pain name, disease, or OTC brand/ingredient (for example,
              acetaminophen, ibuprofen, cetirizine, or acid reflux), or switch categories.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Product Cards Grid */}
      {!loading && !error && products.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const showFallback = !product.imageUrl || imageErrors[product.id];
              return (
                <article
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-blue-300 transition-colors p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    {/* Official Product Image Stage */}
                    <div className="w-full aspect-[4/3] rounded-xl bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center p-3">
                      {!showFallback ? (
                        <img
                          src={product.imageUrl!}
                          alt={`${product.name} official packaging`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImageErrors((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="max-h-full max-w-full object-contain transition-transform duration-200 hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center px-4 gap-2 text-slate-400">
                          <ImageOff className="w-9 h-9 stroke-[1.5]" />
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-slate-600">
                              Image unavailable
                            </p>
                            <p className="text-[11px] text-slate-400">
                              No verified packaging photo published
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Zero-pill Quiet Metadata Line */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[160px]">{product.brandName}</span>
                        {product.strengthOrSize && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{product.strengthOrSize}</span>
                          </>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                        {product.name}
                      </h3>

                      <p className="text-xs text-slate-700 leading-relaxed line-clamp-2 tabular-nums">
                        <span className="font-semibold text-slate-900">Active ingredient: </span>
                        {product.genericIngredient || 'Not specified on label'}
                      </p>

                      {product.manufacturer && (
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                          <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{product.manufacturer}</span>
                        </p>
                      )}

                      {product.description ? (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 pt-0.5">
                          {product.description}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 italic pt-0.5">
                          Open details to inspect full verified FDA label information.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Single Primary Card Action */}
                  <div className="pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => void handleOpenDetails(product)}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      View Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Load More Pagination */}
          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() =>
                  void fetchMedicines(category, activeQuery, products.length, true)
                }
                className="px-6 py-3 rounded-xl bg-white border border-slate-300 hover:border-blue-500 hover:text-blue-700 text-slate-800 text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading more verified products…
                  </>
                ) : (
                  'Load More Products'
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="medicine-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">{selectedProduct.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProduct.brandName}</span>
                  {selectedProduct.dosageForm && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedProduct.dosageForm}</span>
                    </>
                  )}
                </div>
                <h2
                  id="medicine-detail-title"
                  className="text-xl md:text-2xl font-bold text-slate-900 leading-tight"
                >
                  {selectedProduct.name}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSaveProduct(selectedProduct)}
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {savedTitles[selectedProduct.name] ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close details"
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Image + Key Facts Split */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
                <div className="md:col-span-2 space-y-3">
                  <div className="w-full aspect-[4/3] bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center p-3 overflow-hidden">
                    {activeModalImage && !modalImageErrors[activeModalImage.url] ? (
                      <img
                        src={activeModalImage.url}
                        alt={`${selectedProduct.name} official label`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setModalImageErrors((prev) => ({
                            ...prev,
                            [activeModalImage.url]: true,
                          }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center gap-2 text-slate-400">
                        <ImageOff className="w-10 h-10 stroke-[1.5]" />
                        <p className="text-xs font-semibold text-slate-600">Image unavailable</p>
                      </div>
                    )}
                  </div>

                  {modalImages.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {modalImages.map((img, idx) => (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => setSelectedImageIdx(idx)}
                          aria-label={`View packaging image ${idx + 1}`}
                          className={`w-14 h-14 rounded-lg border p-1 bg-slate-50 shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                            selectedImageIdx === idx
                              ? 'border-blue-600 ring-1 ring-blue-600'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt={`${selectedProduct.name} view ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Verified Product Specification Table */}
                <div className="md:col-span-3 space-y-4">
                  <dl className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-sm">
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Brand Name</dt>
                      <dd className="col-span-2 text-slate-900 font-medium">
                        {selectedProduct.brandName}
                      </dd>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Category</dt>
                      <dd className="col-span-2 text-slate-900">{selectedProduct.category}</dd>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Dosage Form</dt>
                      <dd className="col-span-2 text-slate-900">{selectedProduct.dosageForm}</dd>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Pack / Bottle Size</dt>
                      <dd className="col-span-2 text-slate-900 tabular-nums">
                        {selectedProduct.strengthOrSize || 'Not specified in listing'}
                      </dd>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Manufacturer</dt>
                      <dd className="col-span-2 text-slate-900">
                        {selectedProduct.manufacturer || 'Not specified'}
                      </dd>
                    </div>
                    {selectedProduct.ndcCodes.length > 0 && (
                      <div className="px-4 py-3 grid grid-cols-3 gap-3">
                        <dt className="text-xs font-semibold text-slate-500">NDC Code(s)</dt>
                        <dd className="col-span-2 text-slate-800 font-mono text-xs tabular-nums">
                          {selectedProduct.ndcCodes.join(', ')}
                        </dd>
                      </div>
                    )}
                    <div className="px-4 py-3 grid grid-cols-3 gap-3">
                      <dt className="text-xs font-semibold text-slate-500">Source</dt>
                      <dd className="col-span-2 flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-700">{selectedProduct.sourceLabel}</span>
                        <a
                          href={selectedProduct.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-700 hover:underline font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          Official Label
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Active Ingredients List */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Verified Active Ingredients &amp; Label Strength
                </h3>
                {selectedProduct.activeIngredients.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50">
                    {selectedProduct.activeIngredients.map((ing, i) => (
                      <div
                        key={`${ing.name}-${i}`}
                        className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="font-medium text-slate-900">{ing.name}</span>
                        <span className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
                          {ing.strength || 'See package label'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
                    {selectedProduct.genericIngredient}
                  </p>
                )}
              </div>

              {/* Official Label Uses & Warnings */}
              {detailsLoading && (
                <div className="flex items-center gap-2 text-sm text-slate-500 py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  Loading verified label uses and safety warnings…
                </div>
              )}

              {detailsError && !detailsLoading && (
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  {detailsError} You can still view the full official label directly on DailyMed
                  above.
                </p>
              )}

              {!detailsLoading && (detailsData?.uses || detailsData?.purpose || selectedProduct.description) && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">Verified OTC Purpose &amp; Uses</h3>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
                    {detailsData?.uses || detailsData?.purpose || selectedProduct.description}
                  </p>
                </div>
              )}

              {!detailsLoading &&
                detailsData &&
                (detailsData.warnings ||
                  detailsData.doNotUse ||
                  detailsData.askDoctor ||
                  detailsData.askDoctorOrPharmacist ||
                  detailsData.stopUse) && (
                  <div className="space-y-3 border border-amber-200 bg-amber-50/70 rounded-xl p-4 md:p-5 text-amber-950">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      Label Safety Warnings
                    </h3>
                    <div className="space-y-3 text-xs md:text-sm leading-relaxed">
                      {detailsData.doNotUse && (
                        <div>
                          <span className="font-semibold block text-amber-950">Do not use:</span>
                          <p className="text-amber-900">{detailsData.doNotUse}</p>
                        </div>
                      )}
                      {detailsData.askDoctor && (
                        <div>
                          <span className="font-semibold block text-amber-950">
                            Ask a doctor before use:
                          </span>
                          <p className="text-amber-900">{detailsData.askDoctor}</p>
                        </div>
                      )}
                      {detailsData.askDoctorOrPharmacist && (
                        <div>
                          <span className="font-semibold block text-amber-950">
                            Ask a doctor or pharmacist:
                          </span>
                          <p className="text-amber-900">{detailsData.askDoctorOrPharmacist}</p>
                        </div>
                      )}
                      {detailsData.stopUse && (
                        <div>
                          <span className="font-semibold block text-amber-950">
                            Stop use and ask a doctor if:
                          </span>
                          <p className="text-amber-900">{detailsData.stopUse}</p>
                        </div>
                      )}
                      {detailsData.warnings && !detailsData.doNotUse && (
                        <p className="text-amber-900">{detailsData.warnings}</p>
                      )}
                      {detailsData.keepOutOfReach && (
                        <p className="text-xs font-medium text-amber-900 pt-2 border-t border-amber-200">
                          {detailsData.keepOutOfReach}
                        </p>
                      )}
                    </div>
                  </div>
                )}

              {/* Bottom Pharmacist Disclaimer */}
              <div className="border-t border-slate-200 pt-4 text-xs text-slate-600 leading-relaxed flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p>
                  This educational information is not a substitute for advice from a pharmacist or
                  doctor. No dosage recommendations are provided here; follow the physical product
                  label or clinician instructions.
                </p>
                {detailsData?.lastUpdated && (
                  <span className="text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                    Label date: {detailsData.lastUpdated}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
