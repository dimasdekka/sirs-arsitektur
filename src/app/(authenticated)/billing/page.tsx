import React from 'react';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { CreditCard, CheckCircle, Clock, ArrowRight, FileSpreadsheet } from 'lucide-react';

export default async function BillingListPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'kasir' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // Query all invoices (Tagihan) with related pasien and kunjungan details
  const tagihans = await prisma.tagihan.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      kunjungan: {
        include: { pasien: true }
      }
    }
  });

  const pendingBills = tagihans.filter((t) => t.status === 'pending');
  const paidBills = tagihans.filter((t) => t.status === 'lunas');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Billing & Pembayaran Kasir</h2>
        <p className="text-xs text-slate-400">Modul kasir dan keuangan. Proses penagihan biaya konsultasi medis, resep obat, dan klaim BPJS Kesehatan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Unpaid / Pending Billing (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-6">
            <CreditCard className="w-5 h-5 text-purple-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Invois Menunggu Pembayaran ({pendingBills.length})</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                  <th className="py-2.5">No. RM</th>
                  <th className="py-2.5">Nama Pasien</th>
                  <th className="py-2.5">Kunjungan</th>
                  <th className="py-2.5">Total Tagihan</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {pendingBills.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-3.5 font-semibold text-slate-800 dark:text-white">
                      {t.kunjungan.pasien.no_rm}
                    </td>
                    <td className="py-3.5 font-medium">{t.kunjungan.pasien.nama}</td>
                    <td className="py-3.5 capitalize text-slate-500">{t.kunjungan.jenis}</td>
                    <td className="py-3.5 font-bold text-slate-800 dark:text-white">
                      Rp {t.total.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/billing/${t.kunjungan_id}`}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-lg transition text-[11px]"
                      >
                        <span>Kasir Checkout</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {pendingBills.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      <Clock className="w-6 h-6 mx-auto mb-2 text-slate-300 animate-pulse" />
                      Tidak ada tagihan tertunda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial info guidelines (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-tr from-purple-900 to-purple-950 text-purple-200 border border-purple-950 rounded-3xl p-6 shadow-sm">
            <h4 className="text-white font-bold text-sm mb-3">Otomasi billing terintegrasi</h4>
            <p className="text-xs leading-relaxed text-purple-300">
              Modul penagihan SIRS ini secara otomatis mengalkulasi biaya pasien berdasarkan:
            </p>
            <ul className="space-y-2 mt-3 text-xs text-purple-300">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                <span>Registrasi Loket: Rp 50.000</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                <span>Obat Farmasi: (Sesuai resep dokter)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                <span>Penunjang Lab: Rp 100.000 (Jika dirujuk)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span>
                <span>Penunjang Radiologi: Rp 150.000 (Jika dirujuk)</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* History paid billing list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center space-x-2.5 mb-6">
          <CheckCircle className="w-5 h-5 text-emerald-500" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Arsip Kuitansi Terbayar</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                <th className="py-2.5">No. RM</th>
                <th className="py-2.5">Nama Pasien</th>
                <th className="py-2.5">Metode Bayar</th>
                <th className="py-2.5">Total Diterima</th>
                <th className="py-2.5">Tanggal Lunas</th>
                <th className="py-2.5 text-right font-semibold">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {paidBills.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-600 dark:text-slate-400">
                  <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">{t.kunjungan.pasien.no_rm}</td>
                  <td className="py-3 font-semibold">{t.kunjungan.pasien.nama}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                      t.metode_bayar === 'bpjs'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    }`}>
                      {t.metode_bayar}
                    </span>
                  </td>
                  <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Rp {t.total.toLocaleString('id-ID')}</td>
                  <td className="py-3 text-slate-400">
                    {new Date(t.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/billing/${t.kunjungan_id}`}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg transition text-[11px]"
                    >
                      Lihat Kuitansi
                    </Link>
                  </td>
                </tr>
              ))}
              {paidBills.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada kuitansi lunas hari ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
