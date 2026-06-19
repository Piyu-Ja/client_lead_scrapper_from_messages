'use client';

import React, { useEffect, useState } from 'react';
import { useUser } from '../../../../context/UserContext';
import { fetchFields, createField, deleteField } from '../../../../lib/api';
import { Settings2, Plus, Trash2, ShieldAlert } from 'lucide-react';

export default function SettingsPage() {
  const { userId } = useUser();
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadFields();
  }, [userId]);

  const loadFields = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await fetchFields(userId);
      setFields(data);
    } catch (error) {
      console.error("Failed to load fields", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !userId) return;
    
    setIsSubmitting(true);
    try {
      await createField(userId, { name: name.trim(), description: description.trim() });
      setName('');
      setDescription('');
      await loadFields();
    } catch (error) {
      console.error("Failed to add field", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteField = async (fieldId: string) => {
    try {
      await deleteField(fieldId);
      await loadFields();
    } catch (error) {
      console.error("Failed to delete field", error);
    }
  };

  if (!userId) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800">Field Settings</h1>
        <p className="text-slate-500 mt-2">
          Configure the exact data points you want the AI agent to extract from conversations.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] p-6 shadow-[0_8px_40px_rgb(0,0,0,0.04)]">
            <div className="flex items-center gap-3 mb-6 text-slate-800 font-bold">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <Plus size={18} />
              </div>
              Add New Field
            </div>
            
            <form onSubmit={handleAddField} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Field Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Budget"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description / Instructions</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., The maximum budget mentioned by the customer."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[100px] resize-none"
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all shadow-md shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Adding...' : 'Save Field'}
              </button>
            </form>
          </div>
        </div>

        {/* List Section */}
        <div className="md:col-span-2">
          <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] p-6 shadow-[0_8px_40px_rgb(0,0,0,0.04)] min-h-[400px]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3 text-slate-800 font-bold">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Settings2 size={18} />
                </div>
                Active Fields
              </div>
              <span className="text-sm font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                {fields.length} Fields
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20 text-slate-400">
                <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            ) : fields.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                <ShieldAlert size={48} className="mb-4 text-slate-200" />
                <h3 className="text-lg font-bold text-slate-800 mb-1">No fields configured</h3>
                <p className="text-sm">The AI won't know what to extract. Add a field using the form.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((field) => (
                  <div key={field.id} className="flex items-start justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl group hover:border-blue-100 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm mb-1">{field.name}</h4>
                      <p className="text-sm text-slate-500">{field.description}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteField(field.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Delete field"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
