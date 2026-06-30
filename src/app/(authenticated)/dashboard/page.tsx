import React from 'react';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import {
  Users,
  UserPlus,
  Stethoscope,
  Pill,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  FileText,
  Activity
} from 'lucide-react';

export default async function DashboardPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Fetch DB statistics for dashboard
  const userCount = await prisma.user.count();
  const pasienCount = await prisma.pasien.count();
  const activeVisitsCount = await prisma.kunjungan.count({
    where: { status: { in: ['antrean', 'diperiksa'] } }
  });
  const pendingResepCount = await prisma.resep.count({
    where: { status: 'pending' }
  });
  const pendingTagihanCount = await prisma.tagihan.count({
    where: { status: 'pending' }
  });

  const revenueResult = await prisma.tagihan.aggregate({
    _sum: { total: true },
    where: { status: 'lunas' }
  });
  const totalRevenue = revenueResult._sum.total || 0;

  const lowStockObatsCount = await prisma.obat.count({
    where: { stok: { lte: 10 } }
  });

  // Fetch recent visits
  const recentKunjungan = await prisma.kunjungan.findMany({
    take: 5,
    orderBy: { tgl_kunjungan: 'desc' },
    include: {
      pasien: true
    }
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Selamat Datang Kembali, {user.nama}!</h2>
          <p className="text-teal-50 text-sm mt-1.5 opacity-90">
            Aplikasi SIRS RSU Harapan Sehat siap melayani. Anda masuk sebagai <span className="font-bold capitalize bg-white/20 px-2 py-0.5 rounded-md text-xs">{user.role.replace('_', ' ')}</span>.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
          <Activity className="w-5 h-5 text-teal-100 animate-pulse" />
          <span className="text-xs font-bold tracking-wide">PENGUKURAN REAL-TIME</span>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pasien Terdaftar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Pasien</span>
            <div className="p-2.5 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{pasienCount}</h3>
            <p className="text-xs text-slate-400 mt-1">Jiwa terintegrasi</p>
          </div>
        </div>

        {/* Kunjungan Aktif */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Antrean Aktif</span>
            <div className="p-2.5 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-xl">
              <Stethoscope className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{activeVisitsCount}</h3>
            <p className="text-xs text-slate-400 mt-1">Rawat Jalan & IGD</p>
          </div>
        </div>

        {/* Resep Pending */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Resep Antrean</span>
            <div className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
              <Pill className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{pendingResepCount}</h3>
            <p className="text-xs text-slate-400 mt-1">Menunggu penyiapan obat</p>
          </div>
        </div>

        {/* Total Pendapatan / Billing Pending */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Kas Tunai Lunas</span>
            <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white truncate">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </h3>
            <p className="text-xs text-slate-400 mt-1">{pendingTagihanCount} tagihan pending</p>
          </div>
        </div>
      </div>

      {/* Critical Warnings */}
      {lowStockObatsCount > 0 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500" />
            <span className="text-sm font-medium">Ada {lowStockObatsCount} jenis obat dengan stok menipis (≤ 10 pcs). Segera lakukan restocking!</span>
          </div>
          {(user.role === 'apoteker' || user.role === 'superadmin') && (
            <Link
              href="/farmasi/obat"
              className="text-xs font-bold hover:underline flex items-center space-x-1"
            >
              <span>Kelola Obat</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Interactive Quick Links and Recent Visits split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Visits (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Aktivitas Kunjungan Terbaru</h3>
              <p className="text-xs text-slate-400">Daftar pasien yang baru saja didaftarkan atau diperiksa.</p>
            </div>
            <Link
              href={user.role === 'admin_pendaftaran' || user.role === 'superadmin' ? '/pendaftaran' : '/rekam-medis/antrean'}
              className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center space-x-1"
            >
              <span>Lihat Antrean</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-3">No. RM</th>
                  <th className="py-3">Nama Pasien</th>
                  <th className="py-3">Tipe</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {recentKunjungan.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-3.5 font-semibold text-slate-800 dark:text-white">{k.pasien.no_rm}</td>
                    <td className="py-3.5">{k.pasien.nama}</td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
                        k.jenis === 'igd'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : k.jenis === 'ranap'
                          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      }`}>
                        {k.jenis}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                        k.status === 'selesai'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : k.status === 'diperiksa'
                          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                      }`}>
                        {k.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-xs text-slate-400">
                      {new Date(k.tgl_kunjungan).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))}
                {recentKunjungan.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Belum ada kunjungan hari ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions (4 Cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Aksi Cepat Modul</h3>
            <p className="text-xs text-slate-400 mb-6">Pintasan integrasi untuk simulasi alur pasien.</p>

            <div className="space-y-3.5">
              {/* Register Patient */}
              {(user.role === 'admin_pendaftaran' || user.role === 'superadmin') && (
                <Link
                  href="/pendaftaran"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-teal-500/5 hover:bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/10 hover:border-teal-500/20 font-medium text-sm transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <UserPlus className="w-5 h-5" />
                    <span>Daftarkan Pasien Baru</span>
                  </div>
                  <PlusCircle className="w-4 h-4" />
                </Link>
              )}

              {/* RME Queue */}
              {(user.role === 'dokter' || user.role === 'perawat' || user.role === 'superadmin') && (
                <Link
                  href="/rekam-medis/antrean"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-500/5 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/10 hover:border-blue-500/20 font-medium text-sm transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Stethoscope className="w-5 h-5" />
                    <span>Periksa Antrean Pasien</span>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              {/* Resep Queue */}
              {(user.role === 'apoteker' || user.role === 'superadmin') && (
                <Link
                  href="/farmasi/resep"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-500/5 hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/10 hover:border-amber-500/20 font-medium text-sm transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Pill className="w-5 h-5" />
                    <span>Daftar Resep Obat</span>
                  </div>
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    {pendingResepCount}
                  </span>
                </Link>
              )}

              {/* Billing Queue */}
              {(user.role === 'kasir' || user.role === 'superadmin') && (
                <Link
                  href="/billing"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-500/5 hover:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/10 hover:border-purple-500/20 font-medium text-sm transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <CreditCard className="w-5 h-5" />
                    <span>Proses Kasir & Tagihan</span>
                  </div>
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300">
                    {pendingTagihanCount}
                  </span>
                </Link>
              )}

              {/* Admin Users */}
              {user.role === 'superadmin' && (
                <Link
                  href="/admin/users"
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-500/5 hover:bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/10 hover:border-slate-500/20 font-medium text-sm transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5" />
                    <span>Kelola Pengguna Sistem</span>
                  </div>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-5 text-center text-xs text-slate-400">
            Arsitektur Data: SQLite Lokal Terintegrasi
          </div>
        </div>
      </div>
    </div>
  );
}
