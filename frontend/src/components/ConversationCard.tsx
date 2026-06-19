import React from 'react';
import { Clock, Phone, ChevronRight } from 'lucide-react';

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
    <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
      <div className="flex items-start gap-4">
        <div className="mt-1">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Phone size={18} />
          </div>
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            {conversation.customer_phone}
            {isExtracted ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                Extracted
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                Pending
              </span>
            )}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-500 dark:text-slate-400">
            <Clock size={14} />
            <span>
              {isExtracted 
                ? `Last updated ${new Date(conversation.last_extracted_at).toLocaleDateString()}` 
                : 'Awaiting first extraction'}
            </span>
          </div>
        </div>
      </div>
      
      <button 
        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors border shadow-sm ${
          isExtracting 
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait dark:bg-slate-800 dark:border-slate-700' 
            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700'
        }`}
        onClick={() => onExtract(conversation.id)}
        disabled={isExtracting}
      >
        {isExtracting ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          <>
            {isExtracted ? 'Re-extract' : 'Run Extraction'}
            <ChevronRight size={16} className="text-slate-400" />
          </>
        )}
      </button>
    </div>
  );
};
