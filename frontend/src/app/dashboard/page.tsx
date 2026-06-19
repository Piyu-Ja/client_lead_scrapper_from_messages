'use client';

import React from 'react';
import { useConversations } from '../../hooks/useConversations';
import { ConversationList } from '../../components/ConversationList';

export default function DashboardPage() {
  const [userId, setUserId] = React.useState<string>("");

  React.useEffect(() => {
    const stored = localStorage.getItem("current_user_id");
    if (stored) {
      setUserId(stored);
    } else {
      const id = window.prompt("Enter your User ID (from the onboard script):");
      if (id) {
        localStorage.setItem("current_user_id", id);
        setUserId(id);
      }
    }
  }, []);

  const { conversations, loading, extractingId, handleExtract } = useConversations(userId);

  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-xl border border-slate-200 dark:border-slate-700 max-w-md w-full shadow-sm">
          <h2 className="text-xl font-semibold mb-2 text-slate-900 dark:text-white">Authentication Required</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Please provide a valid User ID to access the dashboard.</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-medium transition-colors"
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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Conversations</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Select a conversation to trigger the AI data extraction process.
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <svg className="animate-spin h-8 w-8 text-indigo-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-medium">Loading conversations...</span>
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
