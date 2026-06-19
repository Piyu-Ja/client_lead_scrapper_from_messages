'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Database, Settings, LogOut, MessageSquare } from 'lucide-react';
import { useUser } from '../../context/UserContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { userId } = useUser();

  return (
    <div className="flex h-screen bg-[#f8f9fc] text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-white/70 backdrop-blur-xl border-r border-slate-100 hidden md:flex flex-col m-2 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div className="h-20 flex items-center px-8 border-b border-slate-100/50">
          <div className="flex items-center gap-3 font-bold text-xl text-slate-800">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <MessageSquare size={20} />
            </div>
            ExtractAI
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          <Link href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
            pathname === '/dashboard' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 translate-x-1' 
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
          }`}>
            <LayoutDashboard size={20} />
            Conversations
          </Link>

          {userId && (
            <>
              <Link href={`/dashboard/data/${userId}`} className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                pathname.includes('/data') 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 translate-x-1' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}>
                <Database size={20} />
                Extracted Data
              </Link>

              <Link href={`/dashboard/settings/${userId}`} className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                pathname.includes('/settings') 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 translate-x-1' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}>
                <Settings size={20} />
                Field Settings
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100/50">
          <button className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut size={20} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Soft Background Elements matching reference */}
        <div className="fixed inset-0 pointer-events-none z-[-1] bg-[#f8f9fc]">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-100/50 blur-[120px]"></div>
        </div>
        
        {children}
      </main>
    </div>
  );
}
