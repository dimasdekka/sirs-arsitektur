'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { handleLogout } from '@/app/actions/auth';
import {
  LayoutDashboard,
  UserPlus,
  Stethoscope,
  Pill,
  Database,
  CreditCard,
  BarChart3,
  Users,
  LogOut,
  HeartPulse
} from 'lucide-react';
import { SessionUser } from '@/lib/auth';

interface SidebarContentProps {
  user: SessionUser;
}

export default function SidebarContent({ user }: SidebarContentProps) {
  const pathname = usePathname();

  // Define links mapping
  const links = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['admin_pendaftaran', 'dokter', 'perawat', 'apoteker', 'kasir', 'manajemen', 'superadmin']
    },
    {
      name: 'Pendaftaran Pasien',
      href: '/pendaftaran',
      icon: UserPlus,
      roles: ['admin_pendaftaran', 'superadmin']
    },
    {
      name: 'Rekam Medis (RME)',
      href: '/rekam-medis/antrean',
      icon: Stethoscope,
      roles: ['dokter', 'perawat', 'superadmin']
    },
    {
      name: 'Farmasi (Resep)',
      href: '/farmasi/resep',
      icon: Pill,
      roles: ['apoteker', 'superadmin']
    },
    {
      name: 'Stok Obat',
      href: '/farmasi/obat',
      icon: Database,
      roles: ['apoteker', 'superadmin']
    },
    {
      name: 'Billing & Kasir',
      href: '/billing',
      icon: CreditCard,
      roles: ['kasir', 'superadmin']
    },
    {
      name: 'Laporan Manajemen',
      href: '/laporan',
      icon: BarChart3,
      roles: ['manajemen', 'superadmin']
    },
    {
      name: 'Kelola Staf',
      href: '/admin/users',
      icon: Users,
      roles: ['superadmin']
    }
  ];

  // Filter links by user role
  const visibleLinks = links.filter((link) => link.roles.includes(user.role));

  return (
    <aside className="w-72 bg-slate-900 text-slate-100 flex flex-col justify-between border-r border-slate-800 shadow-xl z-20">
      {/* Sidebar Header / Branding */}
      <div>
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-slate-950/40">
          <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/30 text-teal-400">
            <HeartPulse className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight text-white">SIRS</h1>
            <p className="text-xs font-semibold tracking-wider text-teal-400 uppercase">RSU Harapan Sehat</p>
          </div>
        </div>

        {/* User Info Card inside Sidebar */}
        <div className="p-4 mx-4 my-6 bg-slate-800/40 border border-slate-800 rounded-2xl flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 flex items-center justify-center font-bold">
            {user.nama.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white truncate">{user.nama}</h4>
            <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-md">
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="px-4 space-y-1">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-500/20 to-teal-500/5 text-teal-400 border border-teal-500/10 shadow-inner'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110 text-teal-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer / Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <form action={handleLogout}>
          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2.5 px-4 py-3 text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 rounded-xl transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar Sistem</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
