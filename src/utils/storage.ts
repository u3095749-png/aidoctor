export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  allergies: string;
  existingConditions: string;
  currentMedications: string;
}

export interface HistoryItem {
  id: string;
  type: 'search' | 'disease' | 'pain' | 'medicine';
  title: string;
  timestamp: string;
  itemId?: string;
}

export type ChatLanguage = 'en' | 'ur' | 'roman-ur' | 'hi';

export interface MedicineInfoCardItem {
  name: string;
  form: string;
  uses: string;
  sideEffects: string;
  precautions: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language?: ChatLanguage;
  followUpQuestions?: string[];
  isError?: boolean;
  retryQuery?: string;
  structuredData?: {
    name?: string;
    explanation?: string;
    causes?: string[];
    symptoms?: string[];
    warningSigns?: string[];
    treatments?: string[];
    homeCare?: string[];
    medicinesInfo?: MedicineInfoCardItem[];
    prevention?: string[];
    whenToDoctor?: string[];
    diet?: { eat: string[]; avoid: string[]; tips: string[] };
    isEmergency?: boolean;
    isOffTopic?: boolean;
  };
}

export interface SavedGuide {
  id: string;
  title: string;
  category: string;
  summary: string;
  dateAdded: string;
  type: 'disease' | 'medicine' | 'remedy';
}

const PROFILE_KEY = 'medipulse_user_profile';
const HISTORY_KEY = 'medipulse_health_history';
const CHAT_KEY = 'medipulse_chat_history';
const SAVED_KEY = 'medipulse_saved_guides';
const NOTES_KEY = 'medipulse_health_notes';

export const defaultProfile: UserProfile = {
  name: '',
  age: '',
  gender: 'Prefer not to say',
  allergies: '',
  existingConditions: '',
  currentMedications: ''
};

export function getUserProfile(): UserProfile {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}

export function getHealthHistory(): HistoryItem[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addHealthHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>): void {
  try {
    const history = getHealthHistory();
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleString()
    };
    const updated = [newItem, ...history.slice(0, 49)]; // keep last 50
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save history', e);
  }
}

export function clearHealthHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error('Failed to clear history', e);
  }
}

export function getChatMessages(): ChatMessage[] {
  try {
    const data = localStorage.getItem(CHAT_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch {
    // fallback
  }
  return [
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "Hello! I am your AI Health Assistant. How can I help you understand your health, symptoms, or medical questions today? (Remember, I provide educational guidance and cannot replace a professional doctor.)",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ];
}

export function saveChatMessages(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Failed to save chat', e);
  }
}

export function getSavedGuides(): SavedGuide[] {
  try {
    const data = localStorage.getItem(SAVED_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveGuide(guide: Omit<SavedGuide, 'id' | 'dateAdded'>): void {
  try {
    const saved = getSavedGuides();
    if (!saved.some(s => s.title === guide.title)) {
      const newGuide: SavedGuide = {
        ...guide,
        id: Math.random().toString(36).substring(2, 9),
        dateAdded: new Date().toLocaleDateString()
      };
      localStorage.setItem(SAVED_KEY, JSON.stringify([newGuide, ...saved]));
    }
  } catch (e) {
    console.error('Failed to save guide', e);
  }
}

export function removeSavedGuide(id: string): void {
  try {
    const saved = getSavedGuides();
    const updated = saved.filter(s => s.id !== id);
    localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to remove guide', e);
  }
}

export interface HealthNote {
  id: string;
  title: string;
  content: string;
  date: string;
}

export function getHealthNotes(): HealthNote[] {
  try {
    const data = localStorage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveHealthNote(note: Omit<HealthNote, 'id' | 'date'>): void {
  try {
    const notes = getHealthNotes();
    const newNote: HealthNote = {
      ...note,
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toLocaleDateString()
    };
    localStorage.setItem(NOTES_KEY, JSON.stringify([newNote, ...notes]));
  } catch (e) {
    console.error('Failed to save note', e);
  }
}

export function deleteHealthNote(id: string): void {
  try {
    const notes = getHealthNotes();
    const updated = notes.filter(n => n.id !== id);
    localStorage.setItem(NOTES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to delete note', e);
  }
}
