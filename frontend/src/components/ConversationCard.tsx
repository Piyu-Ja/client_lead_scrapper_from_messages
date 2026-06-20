import React from 'react';
import { Clock, Phone, ChevronRight, Check } from 'lucide-react';
import { formatWhatsAppNumber } from '../lib/utils';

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
  const formattedPhone = formatWhatsAppNumber(conversation.customer_phone);

  return (
    <div className="bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-slate-100 hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)] transition-all duration-300">
      <div className="flex items-start sm:items-center gap-4 sm:gap-5 w-full min-w-0">
        <div className="relative shrink-0">
          <div className="w-12 h-12 rounded-full bg-[#f3f4f6] flex items-center justify-center text-slate-500 shadow-inner">
            <Phone size={20} />
          </div>
          {isExtracted && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
              <Check size={12} className="text-white" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-bold text-slate-800 flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="truncate" title={formattedPhone}>{formattedPhone}</span>
            {isExtracted ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-emerald-50 text-emerald-600 whitespace-nowrap shrink-0">
                Data Extracted
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-orange-50 text-orange-500 whitespace-nowrap shrink-0">
                Pending Extraction
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-sm font-medium text-slate-400">
            <Clock size={14} className="shrink-0" />
            <span className="truncate">
              {isExtracted 
                ? `Updated ${new Date(conversation.last_extracted_at).toLocaleDateString()}` 
                : 'Awaiting first extraction'}
            </span>
          </div>
        </div>
      </div>
      
      <button 
        className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-full transition-all duration-300 ${
          isExtracting 
            ? 'bg-slate-100 text-slate-400 cursor-wait' 
            : isExtracted
              ? 'bg-white text-slate-600 border-2 border-slate-100 hover:border-slate-200 hover:bg-slate-50'
              : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:shadow-blue-600/30'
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
            Extracting...
          </>
        ) : (
          <>
            {isExtracted ? 'Re-extract' : 'Extract'}
            <ChevronRight size={16} className={isExtracted ? "text-slate-400" : "text-blue-300"} />
          </>
        )}
      </button>
    </div>
  );
};
