'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchExtractedData } from '../../../../lib/api';
import { Phone, Hash, Clock, CheckCircle } from 'lucide-react';
import { useUser } from '../../../../context/UserContext';
import { formatWhatsAppNumber } from '../../../../lib/utils';

export default function ExtractedDataPage() {
  const { userId } = useUser();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (userId) {
          const result = await fetchExtractedData(userId);
          setData(result);
        }
      } catch (error) {
        console.error("Failed to load extracted data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userId]);

  const { pivotedData, uniqueFields } = React.useMemo(() => {
    const fieldSet = new Set<string>();
    const grouped: Record<string, any> = {};

    data.forEach(item => {
      fieldSet.add(item.field_name);
      if (!grouped[item.customer_phone]) {
        grouped[item.customer_phone] = {
          customer_phone: item.customer_phone,
          latest_extracted_at: item.extracted_at,
          fields: {}
        };
      }
      
      grouped[item.customer_phone].fields[item.field_name] = item.value;

      // Update latest extracted_at
      if (new Date(item.extracted_at) > new Date(grouped[item.customer_phone].latest_extracted_at)) {
        grouped[item.customer_phone].latest_extracted_at = item.extracted_at;
      }
    });

    const fieldsArray = Array.from(fieldSet).sort();
    const rows = Object.values(grouped).sort((a, b) => 
      new Date(b.latest_extracted_at).getTime() - new Date(a.latest_extracted_at).getTime()
    );

    return { pivotedData: rows, uniqueFields: fieldsArray };
  }, [data]);

  if (!userId) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">Extracted Data</h1>
          <p className="text-slate-500 mt-2">
            Review all fields successfully parsed by the AI across your customer conversations.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full font-bold text-sm">
          <CheckCircle size={18} />
          {data.length} Fields Extracted
        </div>
      </div>

      {/* Content Table */}
      <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[32px] shadow-[0_8px_40px_rgb(0,0,0,0.04)] overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <svg className="animate-spin h-10 w-10 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-semibold">Loading data...</span>
          </div>
        ) : pivotedData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 p-12 text-center text-slate-400">
            <svg className="w-16 h-16 mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
            <h3 className="text-lg font-bold text-slate-800 mb-1">No Data Available</h3>
            <p className="text-sm font-medium">Run an extraction from the conversations tab to populate this table.</p>
          </div>
        ) : (
          <div className="overflow-x-auto p-4">
            <table className="min-w-full border-separate border-spacing-y-2">
              <thead>
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex items-center gap-2"><Phone size={14}/> Customer</div>
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex items-center gap-2"><Clock size={14}/> Extracted At</div>
                  </th>
                  {uniqueFields.map(field => (
                    <th key={field} scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <div className="flex items-center gap-2"><Hash size={14}/> {field}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-transparent">
                {pivotedData.map((row) => (
                  <tr key={row.customer_phone} className="bg-white hover:shadow-md transition-shadow duration-200 rounded-2xl overflow-hidden group">
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-800 rounded-l-2xl border-y border-l border-slate-100 group-hover:border-blue-100">
                      {formatWhatsAppNumber(row.customer_phone)}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-400 font-medium border-y border-slate-100 group-hover:border-blue-100">
                      {new Date(row.latest_extracted_at).toLocaleString()}
                    </td>
                    {uniqueFields.map((field, idx) => {
                      const isLast = idx === uniqueFields.length - 1;
                      return (
                        <td 
                          key={field} 
                          className={`px-6 py-5 text-sm text-slate-800 font-semibold border-y border-slate-100 group-hover:border-blue-100 ${isLast ? 'rounded-r-2xl border-r' : ''}`}
                        >
                          {row.fields[field] || <span className="text-slate-300">-</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
