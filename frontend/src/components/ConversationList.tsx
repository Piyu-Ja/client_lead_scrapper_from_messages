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
    return <div className="text-center p-12 bg-gray-100 rounded-xl text-gray-500 text-lg">No conversations found.</div>;
  }

  return (
    <div className="flex flex-col gap-4 mt-8">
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
