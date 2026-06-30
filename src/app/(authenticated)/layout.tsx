import React from 'react';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SidebarContent from '@/components/SidebarContent';

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50/50 dark:bg-slate-950">
      {/* Sidebar - Server and Client Boundary */}
      <SidebarContent user={user} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Top Navbar */}
        <header className="flex items-center justify-between px-8 py-4 border-b bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Status Sistem:</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 mr-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              Online / Terintegrasi
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user.nama}</p>
              <p className="text-xs text-slate-400 capitalize">{user.role.replace('_', ' ')}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-teal-500/20">
              {user.nama.charAt(0)}
            </div>
          </div>
        </header>

        {/* Main Content Page Container */}
        <main className="p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
