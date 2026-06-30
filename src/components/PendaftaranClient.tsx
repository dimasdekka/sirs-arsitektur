'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { registerPasien, createKunjungan } from '@/app/actions/pendaftaran';
import { Search, UserPlus, FileText, ArrowRight, Printer, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface Pasien {
  id: string;
  no_rm: string;
  nama: string;
  nik: string;
  tgl_lahir: Date;
  jenis_kelamin: string;
  alamat: string;
  no_bpjs: string | null;
}

interface PendaftaranClientProps {
  pasiens: Pasien[];
}

const pasienSchema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter.'),
  nik: z.string().length(16, 'NIK harus tepat 16 digit.'),
  tgl_lahir: z.string().min(1, 'Tanggal lahir wajib diisi.'),
  jenis_kelamin: z.string().min(1, 'Pilih jenis kelamin.'),
  alamat: z.string().min(5, 'Alamat minimal 5 karakter.'),
  no_bpjs: z.string().optional()
});

type PasienFormValues = z.infer<typeof pasienSchema>;

export default function PendaftaranClient({ pasiens }: PendaftaranClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '');
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedPasien, setSelectedPasien] = useState<Pasien | null>(null);
  const [visitType, setVisitType] = useState('rajal');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [queueTicket, setQueueTicket] = useState<{ no_rm: string; nama: string; jenis: string; nomor: number } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<PasienFormValues>({
    resolver: zodResolver(pasienSchema),
    defaultValues: {
      nama: '',
      nik: '',
      tgl_lahir: '',
      jenis_kelamin: 'Laki-laki',
      alamat: '',
      no_bpjs: ''
    }
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/pendaftaran?search=${encodeURIComponent(searchValue)}`);
  };

  const onRegisterSubmit = async (data: PasienFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await registerPasien(data);
      if (res.success && res.data) {
        setSuccessMsg(`Pasien berhasil didaftarkan dengan Nomor Rekam Medis: ${res.data.no_rm}`);
        reset();
        setIsRegistering(false);
        // Automatically select the newly registered patient
        setSelectedPasien(res.data as unknown as Pasien);
      } else {
        setErrorMsg(res.error || 'Terjadi kesalahan.');
      }
    } catch (e) {
      setErrorMsg('Gagal mengirim data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateVisit = async () => {
    if (!selectedPasien) return;
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await createKunjungan(selectedPasien.id, visitType);
      if (res.success && res.data) {
        // Generate mock queue number (simple random or sequence)
        const mockNumber = Math.floor(Math.random() * 50) + 1;
        setQueueTicket({
          no_rm: selectedPasien.no_rm,
          nama: selectedPasien.nama,
          jenis: visitType.toUpperCase(),
          nomor: mockNumber
        });
        setSuccessMsg(`Kunjungan Pasien ${selectedPasien.nama} berhasil dibuat!`);
        setSelectedPasien(null);
      } else {
        setErrorMsg(res.error || 'Gagal membuat kunjungan.');
      }
    } catch (e) {
      setErrorMsg('Gagal memproses kunjungan.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Messages */}
      {successMsg && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs animate-slide-up">
          <div className="flex items-center space-x-2.5">
            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-800 dark:text-rose-400 text-xs animate-slide-up">
          <div className="flex items-center space-x-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="font-bold hover:underline cursor-pointer">Tutup</button>
        </div>
      )}

      {/* Grid: Search and Main Table vs Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Patient List (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Registri Pasien RSU HS</h3>
              <p className="text-xs text-slate-400">Cari rekam medis pasien terdaftar.</p>
            </div>
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setSelectedPasien(null);
                setQueueTicket(null);
              }}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2 text-xs font-bold text-white bg-teal-500 hover:bg-teal-600 rounded-xl transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isRegistering ? 'Lihat Registri' : 'Pasien Baru'}</span>
            </button>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="mb-6 flex gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Cari berdasarkan Nama, No. RM, atau NIK..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Cari
            </button>
          </form>

          {/* Patient Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-2.5">No. RM</th>
                  <th className="py-2.5">Nama</th>
                  <th className="py-2.5">NIK</th>
                  <th className="py-2.5">Tgl Lahir</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {pasiens.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-3 font-semibold text-slate-800 dark:text-white">{p.no_rm}</td>
                    <td className="py-3 font-medium">{p.nama}</td>
                    <td className="py-3 text-slate-400">{p.nik}</td>
                    <td className="py-3">
                      {new Date(p.tgl_lahir).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedPasien(p);
                          setIsRegistering(false);
                          setQueueTicket(null);
                        }}
                        className="px-2.5 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 font-bold rounded-lg transition text-[11px] cursor-pointer"
                      >
                        Pilih Pasien
                      </button>
                    </td>
                  </tr>
                ))}
                {pasiens.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada pasien terdaftar. Silakan daftarkan pasien baru.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Interactivity panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Register Patient Form */}
          {isRegistering && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up">
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Registrasi Pasien Baru</h3>
              <form onSubmit={handleSubmit(onRegisterSubmit)} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Lengkap Pasien</label>
                  <input
                    type="text"
                    {...register('nama')}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  {errors.nama && <p className="text-rose-500 text-[10px] mt-0.5">{errors.nama.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">NIK (Nomor Induk Kependudukan)</label>
                  <input
                    type="text"
                    {...register('nik')}
                    placeholder="16 digit NIK"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  {errors.nik && <p className="text-rose-500 text-[10px] mt-0.5">{errors.nik.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Lahir</label>
                    <input
                      type="date"
                      {...register('tgl_lahir')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                    {errors.tgl_lahir && <p className="text-rose-500 text-[10px] mt-0.5">{errors.tgl_lahir.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Jenis Kelamin</label>
                    <select
                      {...register('jenis_kelamin')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Alamat Domisili</label>
                  <textarea
                    rows={2}
                    {...register('alamat')}
                    placeholder="Alamat lengkap pasien"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                  ></textarea>
                  {errors.alamat && <p className="text-rose-500 text-[10px] mt-0.5">{errors.alamat.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Nomor Kartu BPJS (Opsional)</label>
                  <input
                    type="text"
                    {...register('no_bpjs')}
                    placeholder="Kosongkan jika pasien umum/tunai"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Daftarkan Pasien</span>
                </button>
              </form>
            </div>
          )}

          {/* Create Visit Panel */}
          {selectedPasien && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Buat Kunjungan Baru</h3>
                <button
                  onClick={() => setSelectedPasien(null)}
                  className="text-xs text-slate-400 hover:underline cursor-pointer"
                >
                  Batal
                </button>
              </div>

              {/* Patient Brief Details */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-xs space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-400">Nomor RM:</span>
                  <span className="font-bold text-slate-800 dark:text-white">{selectedPasien.no_rm}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Nama Pasien:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{selectedPasien.nama}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">BPJS:</span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    {selectedPasien.no_bpjs ? selectedPasien.no_bpjs : 'Tidak Ada (Tunai/Umum)'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Pilih Modul Perawatan (Jenis)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['rajal', 'igd', 'ranap'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setVisitType(type)}
                        className={`py-2 text-xs font-bold rounded-xl border capitalize cursor-pointer transition ${
                          visitType === type
                            ? 'bg-teal-500 text-white border-teal-500'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {type === 'rajal' ? 'Rawat Jalan' : type.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleCreateVisit}
                  disabled={isLoading}
                  className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>Buat Kunjungan & Antrean</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Queue Ticket Print Preview */}
          {queueTicket && (
            <div className="bg-amber-50/70 dark:bg-slate-900/40 border border-dashed border-amber-300 dark:border-slate-700 rounded-3xl p-6 shadow-sm text-center space-y-4 animate-scale-up">
              <div className="flex items-center justify-center space-x-1.5 text-amber-800 dark:text-teal-400">
                <Printer className="w-5 h-5" />
                <span className="text-xs font-bold tracking-wider uppercase">STRIP NOMOR ANTREAN</span>
              </div>
              <div className="border-t border-b border-dashed border-amber-300 dark:border-slate-800 py-4 space-y-2">
                <p className="text-[10px] text-slate-400">RSU HARAPAN SEHAT</p>
                <h2 className="text-4xl font-extrabold text-slate-800 dark:text-white">A-{queueTicket.nomor.toString().padStart(3, '0')}</h2>
                <p className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wide">{queueTicket.jenis}</p>
                <div className="text-[10px] text-slate-500 text-left pt-2 space-y-1">
                  <p>Pasien: <span className="font-semibold">{queueTicket.nama}</span></p>
                  <p>No. RM: <span className="font-semibold">{queueTicket.no_rm}</span></p>
                </div>
              </div>
              <button
                onClick={() => window.print()}
                className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 dark:bg-teal-600 dark:hover:bg-teal-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Cetak Tiket Fisik
              </button>
            </div>
          )}

          {/* Default Help card when no action is active */}
          {!isRegistering && !selectedPasien && !queueTicket && (
            <div className="bg-gradient-to-tr from-slate-800 to-slate-900 text-slate-300 border border-slate-800 rounded-3xl p-6 shadow-sm text-center">
              <FileText className="w-8 h-8 text-teal-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">Panduan Petugas Loket</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Pilih pasien dari daftar registri di sebelah kiri untuk membuat Kunjungan Rawat Jalan, IGD, atau Rawat Inap. Jika pasien belum terdaftar, klik tombol <strong>Pasien Baru</strong>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
