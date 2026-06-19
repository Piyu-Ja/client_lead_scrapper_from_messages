import React from 'react';
import { Loader2, Sparkles, Clock, Phone } from 'lucide-react';

interface ConversationCardProps {
  conversation: any;
  onExtract: (id: string) => void;
  isExtracting: boolean;
}

export const ConversationCard: React.FC<ConversationCardProps> = ({ 
  conversation, 
  onExtract, 
  isExtracting 
}) => {
  const isExtracted = !!conversation.last_extracted_at;

  return (
    <div className={`p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden group ${
      isExtracted ? 'glass-card-success' : 'glass-card-pending glass-card'
    }`}>
      {/* Decorative background glow */}
      <div className={`absolute -right-20 -top-20 w-40 h-40 blur-3xl opacity-20 rounded-full pointer-events-none ${
        isExtracted ? 'bg-emerald-500' : 'bg-amber-500'
      }`}></div>

      <div className="flex flex-col gap-2 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            isExtracted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
          }`}>
            <Phone size={20} />
          </div>
          <span className="text-xl font-bold tracking-wide">{conversation.customer_phone}</span>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
          <Clock size={14} />
          <span>
            {isExtracted 
              ? `Extracted at ${new Date(conversation.last_extracted_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} on ${new Date(conversation.last_extracted_at).toLocaleDateString()}` 
              : 'Extraction pending'}
          </span>
        </div>
      </div>
      
      <button 
        className={`relative z-10 px-6 py-3 rounded-xl font-medium cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 min-w-[160px] shadow-lg ${
          isExtracting 
            ? 'bg-blue-600/50 text-white cursor-not-allowed' 
            : isExtracted
              ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40'
              : 'bg-white text-gray-900 hover:bg-gray-100'
        }`}
        onClick={() => onExtract(conversation.id)}
        disabled={isExtracting}
      >
        {isExtracting ? (
          <>
            <Loader2 size={18} className="animate-spin" /> Processing
          </>
        ) : (
          <>
            <Sparkles size={18} className={!isExtracted ? "text-amber-500" : ""} /> 
            {isExtracted ? 'Extract Again' : 'Extract AI Data'}
          </>
        )}
      </button>
    </div>
  );
};
