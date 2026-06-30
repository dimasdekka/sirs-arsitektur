'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { payInvoice } from '@/app/actions/billing';
import { CreditCard, Printer, CheckCircle, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface TagihanItem {
  id: string;
  deskripsi: string;
  jumlah: number;
  harga: number;
}

interface Pasien {
  no_rm: string;
  nama: string;
  nik: string;
  alamat: string;
  no_bpjs: string | null;
}

interface Kunjungan {
  jenis: string;
  tgl_kunjungan: Date;
  pasien: Pasien;
}

interface Tagihan {
  id: string;
  total: number;
  metode_bayar: string;
  status: string;
  items: TagihanItem[];
  kunjungan: Kunjungan;
}

interface BillingCheckoutClientProps {
  tagihan: Tagihan;
}

export default function BillingCheckoutClient({ tagihan }: BillingCheckoutClientProps) {
  const router = useRouter();
  const [metodeBayar, setMetodeBayar] = useState(tagihan.metode_bayar || 'tunai');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePay = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await payInvoice(tagihan.id, metodeBayar);
      if (res.success) {
        setSuccessMsg('Pembayaran berhasil diproses dan dicatat dalam jurnal keuangan!');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal memproses kasir.');
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  const isPaid = tagihan.status === 'lunas';

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        href="/billing"
        className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-slate-600 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Kembali ke Daftar Tagihan</span>
      </Link>

      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-xs flex items-center space-x-2.5 animate-slide-up">
          <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-800 dark:text-rose-400 text-xs flex items-center space-x-2.5 animate-slide-up">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Invois Receipt Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Receipt items list (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          {/* Hospital Header and Invoice Code */}
          <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">RSU HARAPAN SEHAT</h3>
              <p className="text-[10px] text-slate-400">Jl. Merdeka No. 10, Jakarta Pusat</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-500">KODE INVOIS</p>
              <p className="text-xs font-bold text-teal-600 dark:text-teal-400 mt-1 uppercase">INV-{tagihan.id.slice(0, 8)}</p>
            </div>
          </div>

          {/* Pasien Information Details */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-400">Pasien:</p>
              <p className="font-bold text-slate-700 dark:text-slate-200 mt-0.5">{tagihan.kunjungan.pasien.nama}</p>
              <p className="text-slate-400 mt-2">Alamat:</p>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">{tagihan.kunjungan.pasien.alamat}</p>
            </div>
            <div>
              <p className="text-slate-400">Nomor RM / NIK:</p>
              <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">{tagihan.kunjungan.pasien.no_rm} / {tagihan.kunjungan.pasien.nik}</p>
              <p className="text-slate-400 mt-2">Jaminan Kesehatan:</p>
              <p className="font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                {tagihan.kunjungan.pasien.no_bpjs ? `BPJS Kesehatan (${tagihan.kunjungan.pasien.no_bpjs})` : 'Umum / Mandiri'}
              </p>
            </div>
          </div>

          {/* Invoice Expense Table */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Rincian Pembiayaan Medis</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold pb-2">
                    <th className="py-2">Deskripsi Tindakan/Layanan</th>
                    <th className="py-2 text-center">Jumlah</th>
                    <th className="py-2 text-right">Harga Satuan</th>
                    <th className="py-2 text-right">Total Biaya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                  {tagihan.items.map((item) => (
                    <tr key={item.id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-3 font-medium">{item.deskripsi}</td>
                      <td className="py-3 text-center">{item.jumlah}</td>
                      <td className="py-3 text-right">Rp {item.harga.toLocaleString('id-ID')}</td>
                      <td className="py-3 text-right font-semibold">Rp {(item.harga * item.jumlah).toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Grand total */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-between items-center">
            <span className="text-sm font-bold text-slate-500">TOTAL PEMBAYARAN</span>
            <span className="text-xl font-extrabold text-teal-600 dark:text-teal-400">Rp {tagihan.total.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Right checkout widget panel (4 Cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-stretch space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-2">Penyelesaian Transaksi</h3>

          {isPaid ? (
            <div className="space-y-4 text-center">
              {/* PAID stamp */}
              <div className="mx-auto w-24 h-24 border-4 border-dashed border-emerald-500 text-emerald-500 rounded-full flex flex-col items-center justify-center font-black tracking-widest text-sm uppercase select-none transform rotate-12">
                <span>LUNAS</span>
                <span className="text-[8px] font-bold mt-1">KASIR RSU</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Tagihan ini telah dibayar penuh menggunakan metode jaminan:{' '}
                <span className="font-bold text-slate-700 dark:text-slate-200 capitalize">{tagihan.metode_bayar}</span>.
              </p>
              <button
                onClick={() => window.print()}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Kuitansi Fisik</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Payment selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Pilih Jaminan / Metode Bayar</label>
                <div className="grid grid-cols-2 gap-2">
                  {['tunai', 'bpjs'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMetodeBayar(type)}
                      className={`py-2 text-xs font-bold rounded-xl border capitalize cursor-pointer transition ${
                        metodeBayar === type
                          ? 'bg-teal-500 text-white border-teal-500'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {metodeBayar === 'bpjs' && tagihan.kunjungan.pasien.no_bpjs && (
                <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[10px] text-emerald-800 dark:text-emerald-400 font-semibold leading-normal">
                  Klaim BPJS terverifikasi. Biaya konsultasi & obat-obatan akan diteruskan ke Badan Penyelenggara Jaminan Sosial.
                </div>
              )}

              {metodeBayar === 'bpjs' && !tagihan.kunjungan.pasien.no_bpjs && (
                <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-[10px] text-amber-800 dark:text-amber-400 font-semibold leading-normal">
                  Peringatan: Pasien ini tidak memiliki nomor kartu BPJS terdaftar. Silakan koordinasikan jaminan umum.
                </div>
              )}

              <button
                onClick={handlePay}
                disabled={isLoading}
                className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                <span>Bayar & Cetak Kuitansi</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
