'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { fetchExtractedData } from '../../../lib/api';
import { ArrowLeft, Database, Phone, CheckCircle2, Calendar } from 'lucide-react';

export default function ExtractedDataPage() {
  const params = useParams();
  const userId = params.userId as string;
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchExtractedData(userId);
        setData(result);
      } catch (error) {
        console.error("Failed to load extracted data", error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadData();
    }
  }, [userId]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-sm text-purple-400 mb-4 font-medium tracking-wide stagger-1 opacity-0 animate-fade-in-up">
            <Database size={16} />
            Data Repository
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 stagger-2 opacity-0 animate-fade-in-up">
            Extracted <span className="text-gradient">Insights</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl stagger-3 opacity-0 animate-fade-in-up">
            View all the specific data points automatically captured by the AI agent.
          </p>
        </div>
        
        <Link 
          href="/dashboard" 
          className="group flex items-center gap-2 px-6 py-3 glass-panel hover:bg-white/5 text-gray-300 font-medium rounded-xl transition-all duration-300 stagger-4 opacity-0 animate-fade-in-up"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Content Table */}
      <div className="stagger-5 opacity-0 animate-fade-in-up mt-8 relative">
        {/* Glow behind table */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20"></div>
        
        <div className="relative glass-card rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex flex-col justify-center items-center h-64 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <span className="text-gray-400">Loading your data...</span>
            </div>
          ) : data.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-gray-500">
                <Database size={32} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Data Extracted Yet</h3>
              <p className="text-gray-400 max-w-sm">Go to the dashboard and trigger an AI extraction on one of your conversations.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-sm uppercase tracking-wider text-gray-400">
                    <th className="p-5 font-semibold"><div className="flex items-center gap-2"><Phone size={16}/> Customer</div></th>
                    <th className="p-5 font-semibold"><div className="flex items-center gap-2"><Database size={16}/> Data Field</div></th>
                    <th className="p-5 font-semibold"><div className="flex items-center gap-2"><CheckCircle2 size={16}/> Value</div></th>
                    <th className="p-5 font-semibold"><div className="flex items-center gap-2"><Calendar size={16}/> Extracted At</div></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-5">
                        <span className="font-medium text-gray-200">{item.customer_phone}</span>
                      </td>
                      <td className="p-5">
                        <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm border border-blue-500/20">
                          {item.field_name}
                        </span>
                      </td>
                      <td className="p-5">
                        <span className="text-white font-medium group-hover:text-purple-300 transition-colors">
                          {item.value}
                        </span>
                      </td>
                      <td className="p-5 text-gray-500 text-sm">
                        {new Date(item.extracted_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
