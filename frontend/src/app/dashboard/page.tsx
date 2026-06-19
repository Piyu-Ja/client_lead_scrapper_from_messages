'use client';

import React from 'react';
import { useConversations } from '../../hooks/useConversations';
import { ConversationList } from '../../components/ConversationList';
import { useUser } from '../../context/UserContext';
import { LayoutDashboard } from 'lucide-react';

export default function DashboardPage() {
  const { userId, setUserId } = useUser();

  React.useEffect(() => {
    if (!userId) {
      const id = window.prompt("Enter your User ID (from the onboard script):");
      if (id) {
        setUserId(id.trim());
      }
    }
  }, [userId, setUserId]);

  const { conversations, loading, extractingId, handleExtract } = useConversations(userId);

  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="bg-white/70 backdrop-blur-md p-10 rounded-3xl border border-white max-w-md w-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <LayoutDashboard size={28} />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-slate-800">Authentication Required</h2>
          <p className="text-slate-500 mb-6">Please provide a valid User ID to access your dashboard.</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all shadow-md shadow-blue-600/20"
          >
            Enter ID
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800">Conversations</h1>
        <p className="text-slate-500 mt-2">
          Select a conversation to trigger the AI data extraction process.
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] shadow-[0_8px_40px_rgb(0,0,0,0.04)] overflow-hidden min-h-[400px] p-2">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <svg className="animate-spin h-10 w-10 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-semibold">Loading conversations...</span>
          </div>
        ) : (
          <ConversationList 
            conversations={conversations} 
            onExtract={handleExtract} 
            extractingId={extractingId} 
          />
        )}
      </div>
    </div>
  );
}
