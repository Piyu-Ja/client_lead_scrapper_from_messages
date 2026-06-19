import React from 'react';
import { ConversationCard } from './ConversationCard';

interface ConversationListProps {
  conversations: any[];
  onExtract: (id: string) => void;
  extractingId: string | null;
}

export const ConversationList: React.FC<ConversationListProps> = ({ 
  conversations, 
  onExtract, 
  extractingId 
}) => {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-slate-400">
        <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <span className="text-base font-semibold">No conversations found.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      {conversations.map(conv => (
        <ConversationCard 
          key={conv.id} 
          conversation={conv} 
          onExtract={onExtract} 
          isExtracting={extractingId === conv.id} 
        />
      ))}
    </div>
  );
};
