import React from 'react';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Stethoscope, ArrowRight, User, Clock, AlertCircle } from 'lucide-react';

export default async function RekamMedisAntreanPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'dokter' && user.role !== 'perawat' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // Fetch active queue (antrean or diperiksa)
  const activeAntrean = await prisma.kunjungan.findMany({
    where: {
      status: { in: ['antrean', 'diperiksa'] }
    },
    orderBy: { tgl_kunjungan: 'asc' },
    include: {
      pasien: true
    }
  });

  // Calculate age utility
  const getAge = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Antrean Pelayanan Klinis (RME)</h2>
        <p className="text-xs text-slate-400">Pilih pasien dalam antrean untuk melakukan pemeriksaan vital sign atau diagnosis medis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Active Queue Table (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-6">
            <Stethoscope className="w-5 h-5 text-teal-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Pasien Menunggu ({activeAntrean.length})</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-2.5">No. RM</th>
                  <th className="py-2.5">Nama Pasien</th>
                  <th className="py-2.5">Umur / JK</th>
                  <th className="py-2.5">Jenis Layanan</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {activeAntrean.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-4 font-semibold text-slate-800 dark:text-white">{k.pasien.no_rm}</td>
                    <td className="py-4 font-semibold">{k.pasien.nama}</td>
                    <td className="py-4 text-slate-500">
                      {getAge(k.pasien.tgl_lahir)} th / {k.pasien.jenis_kelamin.substring(0, 1)}
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                        k.jenis === 'igd'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : k.jenis === 'ranap'
                          ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      }`}>
                        {k.jenis === 'rajal' ? 'Rawat Jalan' : k.jenis.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                        k.status === 'diperiksa'
                          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse'
                      }`}>
                        {k.status === 'diperiksa' ? 'Diperiksa' : 'Antrean'}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/rekam-medis/${k.id}`}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 font-bold rounded-lg transition text-[11px] ${
                          user.role === 'perawat'
                            ? 'bg-indigo-500 hover:bg-indigo-600 text-white'
                            : 'bg-teal-500 hover:bg-teal-600 text-white'
                        }`}
                      >
                        <span>{user.role === 'perawat' ? 'Triage / Vital' : 'Pemeriksaan'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {activeAntrean.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      Tidak ada pasien dalam antrean aktif.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clinical Info Guidelines (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-tr from-indigo-900 to-indigo-950 text-indigo-200 border border-indigo-950 rounded-3xl p-6 shadow-sm">
            <h4 className="text-white font-bold text-sm mb-3">Pedoman Alur Kerja Medis</h4>
            <ul className="space-y-3 text-xs leading-relaxed text-indigo-300">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1.5 bg-teal-400 rounded-full flex-shrink-0"></span>
                <span><strong>Perawat (Triage):</strong> Memilih pasien baru untuk mengukur keluhan utama (anamnesis) dan tanda vital. Setelah disimpan, status antrean berubah menjadi <em>Diperiksa</em>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1.5 bg-teal-400 rounded-full flex-shrink-0"></span>
                <span><strong>Dokter (Pemeriksaan):</strong> Mendiagnosa keluhan, memberikan terapi obat (resep), merujuk lab/radiologi jika perlu, dan menandai <em>Selesai</em>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1.5 bg-teal-400 rounded-full flex-shrink-0"></span>
                <span><strong>Otomasi:</strong> Pengisian resep dan rujukan penunjang akan otomatis diteruskan ke kasir dan bagian farmasi secara real-time.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
