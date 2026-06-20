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

              <Link href={`/dashboard/whatsapp/${userId}`} className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                pathname.includes('/whatsapp') 
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20 translate-x-1' 
                  : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
              }`}>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                WhatsApp Web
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
      <main className="flex-1 overflow-y-auto relative pb-20 md:pb-0">
        {/* Soft Background Elements matching reference */}
        <div className="fixed inset-0 pointer-events-none z-[-1] bg-[#f8f9fc]">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-100/50 blur-[120px]"></div>
        </div>
        
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-100 flex items-center justify-around p-3 pb-6 z-50 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
        <Link href="/dashboard" className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
          pathname === '/dashboard' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
        }`}>
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold">Chats</span>
        </Link>
        
        {userId && (
          <>
            <Link href={`/dashboard/data/${userId}`} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              pathname.includes('/data') ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}>
              <Database size={24} />
              <span className="text-[10px] font-bold">Data</span>
            </Link>

            <Link href={`/dashboard/settings/${userId}`} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              pathname.includes('/settings') ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}>
              <Settings size={24} />
              <span className="text-[10px] font-bold">Fields</span>
            </Link>

            <Link href={`/dashboard/whatsapp/${userId}`} className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              pathname.includes('/whatsapp') ? 'text-emerald-500' : 'text-slate-400 hover:text-slate-600'
            }`}>
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              <span className="text-[10px] font-bold">WA Web</span>
            </Link>
          </>
        )}
      </nav>
    </div>
  );
}
