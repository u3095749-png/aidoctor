export type MedicineCategory = 'Syrups' | 'Tablets';
export type MedicineCategoryFilter = 'all' | 'syrups' | 'tablets';
export type MedicineSearchLanguage = 'en' | 'ur' | 'roman-ur' | 'hi';

export interface ActiveIngredientItem {
  name: string;
  strength: string | null;
}

export interface MedicineProduct {
  id: string;
  setId: string;
  name: string;
  brandName: string;
  genericIngredient: string;
  activeIngredients: ActiveIngredientItem[];
  category: MedicineCategory;
  dosageForm: string;
  strengthOrSize: string | null;
  manufacturer: string | null;
  description: string | null;
  imageUrl: string | null;
  imageCount: number;
  ndcCodes: string[];
  sourceUrl: string;
  sourceLabel: string;
}

export interface MedicineSearchGuidance {
  language: MedicineSearchLanguage;
  queryType: 'brand_or_ingredient' | 'symptom_or_pain' | 'disease' | 'emergency';
  title: string;
  summary: string;
  treatmentOptions: string[];
  safetyWarnings: string[];
  whenToSeeDoctor: string;
  isEmergency: boolean;
  otcApplicable: boolean;
}

export interface MedicinesApiResponse {
  products: MedicineProduct[];
  total: number;
  hasMore: boolean;
  category: MedicineCategoryFilter;
  query: string;
  source: string;
  guidance?: MedicineSearchGuidance | null;
  matchedIngredients?: string[];
  error?: string;
}

export interface MedicineDetailImage {
  name: string;
  url: string;
  officialUrl: string;
}

export interface MedicineDetailsResponse {
  setId: string;
  purpose: string | null;
  uses: string | null;
  warnings: string | null;
  doNotUse: string | null;
  askDoctor: string | null;
  askDoctorOrPharmacist: string | null;
  stopUse: string | null;
  keepOutOfReach: string | null;
  images: MedicineDetailImage[];
  sourceUrl: string;
  lastUpdated: string | null;
  error?: string;
}
