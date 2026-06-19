'use client';

import React from 'react';
import Link from 'next/link';
import { useConversations } from '../../hooks/useConversations';
import { ConversationList } from '../../components/ConversationList';
import { ArrowRight, MessageSquare } from 'lucide-react';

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
      <div className="flex items-center justify-center min-h-screen">
        <div className="glass-panel p-8 rounded-2xl animate-fade-in-up">
          <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
          <p className="text-gray-400">Please provide a valid User ID to access the dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-16 lg:py-24 animate-fade-in-up">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-sm text-blue-400 mb-4 font-medium tracking-wide stagger-1 opacity-0 animate-fade-in-up">
            <MessageSquare size={16} />
            AI Extraction Dashboard
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 stagger-2 opacity-0 animate-fade-in-up">
            Your <span className="text-gradient">Conversations</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl stagger-3 opacity-0 animate-fade-in-up">
            Manage your customer chats and automatically extract crucial fields using advanced AI.
          </p>
        </div>
        
        <Link 
          href={`/data/${userId}`} 
          className="group relative inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl transition-all duration-300 backdrop-blur-md border border-white/10 hover:border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] overflow-hidden stagger-4 opacity-0 animate-fade-in-up"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          <span>View Extracted Data</span>
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Content Section */}
      <div className="stagger-5 opacity-0 animate-fade-in-up mt-8">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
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
