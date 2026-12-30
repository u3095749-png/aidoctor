import React, { useState, useEffect } from 'react';
import { History, Trash2, Clock, FileText, Plus, Check } from 'lucide-react';
import { getHealthHistory, clearHealthHistory, getHealthNotes, saveHealthNote, deleteHealthNote, HealthNote, HistoryItem } from '../utils/storage';

interface HealthHistoryProps {
  onNavigate: (page: string) => void;
}

export const HealthHistory: React.FC<HealthHistoryProps> = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [notes, setNotes] = useState<HealthNote[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  useEffect(() => {
    setHistory(getHealthHistory());
    setNotes(getHealthNotes());
  }, []);

  const handleClearHistory = () => {
    clearHealthHistory();
    setHistory([]);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteTitle.trim() && newNoteContent.trim()) {
      saveHealthNote({ title: newNoteTitle.trim(), content: newNoteContent.trim() });
      setNewNoteTitle('');
      setNewNoteContent('');
      setShowAddNote(false);
      setNotes(getHealthNotes());
    }
  };

  const handleDeleteNote = (id: string) => {
    deleteHealthNote(id);
    setNotes(getHealthNotes());
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-8 rounded-3xl text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-400 text-xs font-semibold">
          <History className="w-4 h-4" />
          Local Health History & Personal Notes
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Health History & Notes</h1>
        <p className="text-blue-100 text-sm md:text-base max-w-2xl">
          Review your previous health searches, symptoms checked, and maintain personal health notes securely stored in your browser.
        </p>
      </div>

      {/* Personal Notes Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Personal Health Notes</h2>
              <p className="text-slate-600 text-xs">Keep track of your symptoms, doctor appointments, or questions</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddNote(!showAddNote)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Note
          </button>
        </div>

        {showAddNote && (
          <form onSubmit={handleAddNote} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 animate-in fade-in duration-200">
            <h3 className="font-bold text-sm text-slate-900">Create Personal Note</h3>
            <input
              type="text"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="Note title (e.g., Doctor appointment questions)..."
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder="Write your note details here..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddNote(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer flex items-center gap-1"
              >
                <Check className="w-4 h-4" />
                Save Note
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.map((note) => (
            <div key={note.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">{note.title}</h3>
                  <span className="text-[10px] text-slate-400">{note.date}</span>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">{note.content}</p>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Note
                </button>
              </div>
            </div>
          ))}
          {notes.length === 0 && !showAddNote && (
            <p className="col-span-full text-center text-slate-500 text-xs py-6">No personal health notes saved yet.</p>
          )}
        </div>
      </div>

      {/* Search & Activity History Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Recent Search & Check History</h2>
              <p className="text-slate-600 text-xs">Saved locally in your browser storage</p>
            </div>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear History
            </button>
          )}
        </div>

        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                <span className="font-medium text-slate-800">{item.title}</span>
              </div>
              <span className="text-xs text-slate-400">{item.timestamp}</span>
            </div>
          ))}

          {history.length === 0 && (
            <p className="text-center text-slate-500 text-sm py-8">No recent history recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};
