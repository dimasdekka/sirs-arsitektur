'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createObat, updateObat } from '@/app/actions/farmasi';
import { Database, Plus, Edit2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface Obat {
  id: string;
  nama_obat: string;
  satuan: string;
  stok: number;
  harga: number;
}

interface FarmasiObatClientProps {
  obats: Obat[];
}

const obatSchema = z.object({
  nama_obat: z.string().min(2, 'Nama obat minimal 2 karakter.'),
  satuan: z.string().min(1, 'Satuan wajib diisi (misal: tablet, botol).'),
  stok: z.number().int().min(0, 'Stok minimal 0.'),
  harga: z.number().min(0, 'Harga minimal 0.')
});

type ObatFormValues = z.infer<typeof obatSchema>;

export default function FarmasiObatClient({ obats }: FarmasiObatClientProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [editingObat, setEditingObat] = useState<Obat | null>(null);
  const [editStok, setEditStok] = useState(0);
  const [editHarga, setEditHarga] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ObatFormValues>({
    resolver: zodResolver(obatSchema),
    defaultValues: {
      nama_obat: '',
      satuan: 'tablet',
      stok: 100,
      harga: 1000
    }
  });

  const onAddSubmit = async (data: ObatFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await createObat(data);
      if (res.success && res.data) {
        setSuccessMsg(`Obat ${res.data.nama_obat} berhasil ditambahkan ke inventaris.`);
        reset();
        setIsAdding(false);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal menambahkan obat.');
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingObat) return;
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await updateObat(editingObat.id, editStok, editHarga);
      if (res.success) {
        setSuccessMsg(`Data obat ${editingObat.nama_obat} berhasil diperbarui.`);
        setEditingObat(null);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal memperbarui obat.');
      }
    } catch (e) {
      setErrorMsg('Gagal mengirim data.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs flex items-center justify-between animate-slide-up">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-800 dark:text-rose-400 text-xs flex items-center justify-between animate-slide-up">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Drug Table (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2.5">
              <Database className="w-5 h-5 text-teal-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white font-sans">Katalog Stok Obat Gantung ({obats.length})</h3>
            </div>
            <button
              onClick={() => {
                setIsAdding(!isAdding);
                setEditingObat(null);
              }}
              className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-white bg-teal-500 hover:bg-teal-600 rounded-xl transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isAdding ? 'Lihat Katalog' : 'Tambah Obat'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                  <th className="py-2.5">Nama Obat</th>
                  <th className="py-2.5">Satuan</th>
                  <th className="py-2.5">Stok Sisa</th>
                  <th className="py-2.5">Harga Eceran</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {obats.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-3 font-semibold text-slate-800 dark:text-white">{o.nama_obat}</td>
                    <td className="py-3 capitalize">{o.satuan}</td>
                    <td className="py-3">
                      <span className={`font-bold ${o.stok <= 10 ? 'text-rose-500 animate-pulse' : 'text-slate-700 dark:text-slate-300'}`}>
                        {o.stok}
                      </span>
                    </td>
                    <td className="py-3">Rp {o.harga.toLocaleString('id-ID')}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          setEditingObat(o);
                          setEditStok(o.stok);
                          setEditHarga(o.harga);
                          setIsAdding(false);
                          setSuccessMsg(null);
                          setErrorMsg(null);
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Interaction panels (4 Cols) */}
        <div className="lg:col-span-4">
          {/* Add Drug Panel */}
          {isAdding && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Tambah Registri Obat</h3>
              <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nama Obat</label>
                  <input
                    type="text"
                    {...register('nama_obat')}
                    placeholder="Contoh: Cetirizine 10mg"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  />
                  {errors.nama_obat && <p className="text-rose-500 text-[10px] mt-0.5">{errors.nama_obat.message}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Satuan</label>
                  <input
                    type="text"
                    {...register('satuan')}
                    placeholder="tablet, botol, tube, dll"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  />
                  {errors.satuan && <p className="text-rose-500 text-[10px] mt-0.5">{errors.satuan.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Stok Awal</label>
                    <input
                      type="number"
                      {...register('stok', { valueAsNumber: true })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Harga (Rupiah)</label>
                    <input
                      type="number"
                      {...register('harga', { valueAsNumber: true })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none text-center"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1 transition cursor-pointer"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Tambah Obat</span>
                </button>
              </form>
            </div>
          )}

          {/* Edit Drug Stock / Price Panel */}
          {editingObat && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up space-y-4">
              <div className="flex justify-between items-start">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Edit Stok & Harga</h3>
                <button
                  onClick={() => setEditingObat(null)}
                  className="text-xs text-slate-400 hover:underline cursor-pointer"
                >
                  Batal
                </button>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                <p className="text-slate-400">Nama Obat:</p>
                <p className="font-bold text-slate-800 dark:text-white mt-0.5">{editingObat.nama_obat}</p>
                <p className="text-[10px] text-slate-400 capitalize mt-1">Satuan: {editingObat.satuan}</p>
              </div>

              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Stok Tersedia</label>
                  <input
                    type="number"
                    min={0}
                    value={editStok}
                    onChange={(e) => setEditStok(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none text-center font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Harga Satuan (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={editHarga}
                    onChange={(e) => setEditHarga(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none text-center font-semibold text-teal-600 dark:text-teal-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1 transition cursor-pointer"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Perbarui Data</span>
                </button>
              </form>
            </div>
          )}

          {/* Guidelines */}
          {!isAdding && !editingObat && (
            <div className="bg-gradient-to-tr from-slate-800 to-slate-900 text-slate-300 border border-slate-800 rounded-3xl p-6 shadow-sm text-center">
              <Database className="w-8 h-8 text-teal-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">Inventaris Depo Farmasi</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Kelola master obat rumah sakit. Anda dapat menambahkan obat baru, melakukan penyesuaian stok fisik (restocking), atau memperbarui harga eceran obat.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
