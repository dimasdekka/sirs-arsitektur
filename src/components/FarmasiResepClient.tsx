'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { dispenseResep } from '@/app/actions/farmasi';
import { Pill, CheckCircle, AlertCircle, Loader2, Clock, User, ClipboardList, Printer } from 'lucide-react';

interface Obat {
  id: string;
  nama_obat: string;
  satuan: string;
}

interface ResepItem {
  id: string;
  jumlah: number;
  obat: Obat;
}

interface Pasien {
  no_rm: string;
  nama: string;
}

interface Kunjungan {
  jenis: string;
  pasien: Pasien;
}

interface Resep {
  id: string;
  status: string;
  createdAt: Date;
  kunjungan: Kunjungan;
  items: ResepItem[];
}

interface FarmasiResepClientProps {
  reseps: Resep[];
}

export default function FarmasiResepClient({ reseps }: FarmasiResepClientProps) {
  const router = useRouter();
  const [selectedResep, setSelectedResep] = useState<Resep | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleDispense = async () => {
    if (!selectedResep) return;
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await dispenseResep(selectedResep.id);
      if (res.success) {
        setSuccessMsg(`Resep pasien ${selectedResep.kunjungan.pasien.nama} berhasil diserahkan! Stok obat dipotong.`);
        setSelectedResep(null);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal merampungkan resep.');
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  const pendingReseps = reseps.filter((r) => r.status === 'pending');
  const completedReseps = reseps.filter((r) => r.status === 'diserahkan');

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs flex items-center justify-between animate-slide-up">
          <div className="flex items-center space-x-2.5">
            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-800 dark:text-rose-400 text-xs flex items-center justify-between animate-slide-up">
          <div className="flex items-center space-x-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Prescription List Column (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-6">
            <Pill className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Antrean Resep Masuk</h3>
          </div>

          {/* Pending Prescription Subtable */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Menunggu Penyiapan ({pendingReseps.length})</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                    <th className="py-2.5">No. RM</th>
                    <th className="py-2.5">Nama Pasien</th>
                    <th className="py-2.5">Tipe</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                  {pendingReseps.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                      <td className="py-3 font-semibold text-slate-800 dark:text-white">{r.kunjungan.pasien.no_rm}</td>
                      <td className="py-3 font-medium">{r.kunjungan.pasien.nama}</td>
                      <td className="py-3 capitalize text-slate-500">{r.kunjungan.jenis}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedResep(r);
                            setSuccessMsg(null);
                            setErrorMsg(null);
                          }}
                          className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold rounded-lg transition text-[11px] cursor-pointer"
                        >
                          Siapkan Obat
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pendingReseps.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        <Clock className="w-6 h-6 mx-auto mb-2 text-slate-300 animate-pulse" />
                        Tidak ada antrean resep obat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* History Prescription Subtable */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Selesai Diserahkan ({completedReseps.length})</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                    <th className="py-2.5">No. RM</th>
                    <th className="py-2.5">Nama Pasien</th>
                    <th className="py-2.5">Item Obat</th>
                    <th className="py-2.5">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                  {completedReseps.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-600 dark:text-slate-400">
                      <td className="py-3 font-semibold">{r.kunjungan.pasien.no_rm}</td>
                      <td className="py-3 font-medium">{r.kunjungan.pasien.nama}</td>
                      <td className="py-3 truncate max-w-[200px]" title={r.items.map(i => `${i.obat.nama_obat} (${i.jumlah})`).join(', ')}>
                        {r.items.map((i) => `${i.obat.nama_obat} (${i.jumlah})`).join(', ')}
                      </td>
                      <td className="py-3 text-slate-400">
                        {new Date(r.createdAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))}
                  {completedReseps.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Belum ada resep yang diselesaikan hari ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Prescription Detail Dispenser (5 Cols) */}
        <div className="lg:col-span-5">
          {selectedResep ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up space-y-4">
              <div className="flex justify-between items-start">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Form Penyiapan E-Resep</h3>
                <button
                  onClick={() => setSelectedResep(null)}
                  className="text-xs text-slate-400 hover:underline cursor-pointer"
                >
                  Tutup
                </button>
              </div>

              {/* Patient details banner */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Nama Pasien:</span>
                  <span className="font-bold text-slate-800 dark:text-white">{selectedResep.kunjungan.pasien.nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Nomor RM:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedResep.kunjungan.pasien.no_rm}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Unit Layanan:</span>
                  <span className="font-semibold text-teal-600 dark:text-teal-400 uppercase">{selectedResep.kunjungan.jenis}</span>
                </div>
              </div>

              {/* Drug list */}
              <div>
                <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">Rincian Obat & Dosis</h4>
                <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-3 bg-slate-50/50 dark:bg-slate-950/20">
                  {selectedResep.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white">{item.obat.nama_obat}</p>
                        <p className="text-[10px] text-slate-400">Dosis standar / oral</p>
                      </div>
                      <span className="font-bold text-teal-600 dark:text-teal-400">{item.jumlah} {item.obat.satuan}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Print and Dispense */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => window.print()}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Etiket Obat</span>
                </button>

                <button
                  onClick={handleDispense}
                  disabled={isLoading}
                  className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>Verifikasi & Serahkan Obat</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-tr from-slate-800 to-slate-900 text-slate-300 border border-slate-800 rounded-3xl p-6 shadow-sm text-center">
              <ClipboardList className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">Dispensasi Obat Terintegrasi</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Pilih resep pasien dari antrean sebelah kiri. Apoteker bertugas memvalidasi fisik obat, mencetak etiket dosis, dan menyetujui transaksi untuk memperbarui inventaris stok obat secara real-time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
