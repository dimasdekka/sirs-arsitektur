'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveAnamnesis, submitRME } from '@/app/actions/rekammedis';
import {
  FileText,
  Activity,
  HeartPulse,
  Pill,
  Trash2,
  Send,
  Loader2,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  FlaskConical,
  Image
} from 'lucide-react';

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

interface RekamMedis {
  id: string;
  anamnesis: string;
  diagnosis: string;
  catatan_dokter: string;
}

interface Kunjungan {
  id: string;
  jenis: string;
  status: string;
  pasien: Pasien;
  rekamMedis: RekamMedis | null;
}

interface Obat {
  id: string;
  nama_obat: string;
  satuan: string;
  stok: number;
  harga: number;
}

interface RmeExaminationClientProps {
  kunjungan: Kunjungan;
  obats: Obat[];
  userRole: string;
}

export default function RmeExaminationClient({ kunjungan, obats, userRole }: RmeExaminationClientProps) {
  const router = useRouter();
  const [anamnesisText, setAnamnesisText] = useState(kunjungan.rekamMedis?.anamnesis || '');
  const [diagnosisText, setDiagnosisText] = useState(kunjungan.rekamMedis?.diagnosis || '');
  const [catatanText, setCatatanText] = useState(kunjungan.rekamMedis?.catatan_dokter || '');

  // Prescription items state
  const [resepList, setResepList] = useState<{ obatId: string; nama: string; jumlah: number; satuan: string }[]>([]);
  const [selectedObatId, setSelectedObatId] = useState('');
  const [obatQty, setObatQty] = useState(1);

  // Referral state
  const [rujukLab, setRujukLab] = useState(false);
  const [rujukRad, setRujukRad] = useState(false);

  // Status/Loading indicators
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const getAge = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleAddDrug = () => {
    if (!selectedObatId) return;
    const obat = obats.find((o) => o.id === selectedObatId);
    if (!obat) return;

    if (obatQty > obat.stok) {
      alert(`Stok tidak mencukupi. Stok saat ini: ${obat.stok} ${obat.satuan}`);
      return;
    }

    // Check if drug already added
    const existingIndex = resepList.findIndex((item) => item.obatId === selectedObatId);
    if (existingIndex >= 0) {
      const updatedList = [...resepList];
      updatedList[existingIndex].jumlah += obatQty;
      setResepList(updatedList);
    } else {
      setResepList([
        ...resepList,
        {
          obatId: obat.id,
          nama: obat.nama_obat,
          jumlah: obatQty,
          satuan: obat.satuan
        }
      ]);
    }

    // Reset drug fields
    setSelectedObatId('');
    setObatQty(1);
  };

  const handleRemoveDrug = (index: number) => {
    setResepList(resepList.filter((_, i) => i !== index));
  };

  const handleSaveAnamnesis = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await saveAnamnesis(kunjungan.id, anamnesisText);
      if (res.success) {
        setSuccessMsg('Catatan vital & anamnesis berhasil disimpan oleh perawat.');
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal menyimpan anamnesis.');
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitExamination = async () => {
    if (!diagnosisText.trim()) {
      setErrorMsg('Dokter wajib mengisi diagnosis pasien sebelum menyelesaikan kunjungan.');
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await submitRME(kunjungan.id, diagnosisText, catatanText, resepList, {
        lab: rujukLab,
        radiologi: rujukRad
      });
      if (res.success) {
        setSuccessMsg('Rekam Medis Elektronik (RME) berhasil diselesaikan! Mengarahkan kembali ke antrean...');
        setTimeout(() => {
          router.push('/rekam-medis/antrean');
          router.refresh();
        }, 1500);
      } else {
        setErrorMsg(res.error || 'Gagal merampungkan rekam medis.');
        setIsLoading(false);
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan sistem.');
      setIsLoading(false);
    }
  };

  const isPerawat = userRole === 'perawat';
  const isDokter = userRole === 'dokter';
  const isAdmin = userRole === 'superadmin';

  return (
    <div className="space-y-6">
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

      {/* Patient Information Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center space-x-2">
          <HeartPulse className="w-4 h-4 text-rose-500" />
          <span>Informasi Rekam Medis Pasien</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs">
          <div>
            <p className="text-slate-400">Nama Lengkap Pasien</p>
            <p className="font-bold text-slate-800 dark:text-white text-sm mt-1">{kunjungan.pasien.nama}</p>
          </div>
          <div>
            <p className="text-slate-400">Nomor Rekam Medis (RM)</p>
            <p className="font-bold text-teal-600 dark:text-teal-400 text-sm mt-1">{kunjungan.pasien.no_rm}</p>
          </div>
          <div>
            <p className="text-slate-400">NIK / BPJS</p>
            <p className="font-semibold text-slate-700 dark:text-slate-200 mt-1">
              {kunjungan.pasien.nik} <br />
              <span className="text-[10px] text-slate-400">
                BPJS: {kunjungan.pasien.no_bpjs || 'Tidak terdaftar (Umum)'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-slate-400">Umur / Jenis Kelamin</p>
            <p className="font-semibold text-slate-700 dark:text-slate-200 mt-1">
              {getAge(kunjungan.pasien.tgl_lahir)} Tahun / {kunjungan.pasien.jenis_kelamin}
            </p>
          </div>
        </div>
        <div className="border-t border-slate-100 dark:border-slate-800 mt-4 pt-3.5 text-xs">
          <p className="text-slate-400">Alamat Domisili:</p>
          <p className="text-slate-700 dark:text-slate-300 mt-0.5">{kunjungan.pasien.alamat}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Triage / Anamnesis - Filled by Nurse (5 Cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-4">
            <Activity className="w-5 h-5 text-indigo-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Anamnesis & Vital Signs</h3>
              <p className="text-[10px] text-slate-400">Diisi oleh perawat sebelum dokter mendiagnosis.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                Keluhan Utama & Catatan Tanda Vital
              </label>
              <textarea
                rows={6}
                value={anamnesisText}
                onChange={(e) => setAnamnesisText(e.target.value)}
                disabled={kunjungan.status === 'selesai' || (!isPerawat && !isAdmin && !isDokter)}
                placeholder="Contoh: TD: 120/80 mmHg, Suhu: 38.5 C, Keluhan pusing berputar dan nyeri otot..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none disabled:bg-slate-100 dark:disabled:bg-slate-950/80"
              ></textarea>
            </div>

            {(isPerawat || isAdmin) && kunjungan.status !== 'selesai' && (
              <button
                onClick={handleSaveAnamnesis}
                disabled={isLoading}
                className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Simpan Vital Signs (Perawat)</span>
              </button>
            )}
          </div>
        </div>

        {/* Diagnosis & Prescriptions - Filled by Doctor (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-5">
            <FileText className="w-5 h-5 text-teal-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Pemeriksaan & Tindakan Dokter</h3>
              <p className="text-[10px] text-slate-400">Diagnosis penyakit, resep obat, dan rujukan penunjang medis.</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Diagnosis (Zod constraint) */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Diagnosis Utama</label>
              <input
                type="text"
                value={diagnosisText}
                onChange={(e) => setDiagnosisText(e.target.value)}
                disabled={kunjungan.status === 'selesai' || (!isDokter && !isAdmin)}
                placeholder="Contoh: ISPA / Gastroentritis Akut / Hipertensi Primer"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:bg-slate-100 dark:disabled:bg-slate-950/80"
              />
            </div>

            {/* Catatan Dokter */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Catatan Medis & Terapi</label>
              <textarea
                rows={3}
                value={catatanText}
                onChange={(e) => setCatatanText(e.target.value)}
                disabled={kunjungan.status === 'selesai' || (!isDokter && !isAdmin)}
                placeholder="Anjuran istirahat, cara minum obat, atau tindakan keperawatan khusus..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none disabled:bg-slate-100 dark:disabled:bg-slate-950/80"
              ></textarea>
            </div>

            {/* Rujukan Penunjang */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Rujuk Penunjang Medis (Otomatis)</label>
              <div className="flex space-x-6">
                <label className="inline-flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <input
                    type="checkbox"
                    checked={rujukLab}
                    onChange={(e) => setRujukLab(e.target.checked)}
                    disabled={kunjungan.status === 'selesai' || (!isDokter && !isAdmin)}
                    className="w-4 h-4 rounded text-teal-500 border-slate-300 focus:ring-teal-500"
                  />
                  <FlaskConical className="w-3.5 h-3.5 text-slate-400" />
                  <span>Rujuk Laboratorium (Darah, Urine)</span>
                </label>

                <label className="inline-flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <input
                    type="checkbox"
                    checked={rujukRad}
                    onChange={(e) => setRujukRad(e.target.checked)}
                    disabled={kunjungan.status === 'selesai' || (!isDokter && !isAdmin)}
                    className="w-4 h-4 rounded text-teal-500 border-slate-300 focus:ring-teal-500"
                  />
                  <Image className="w-3.5 h-3.5 text-slate-400" />
                  <span>Rujuk Radiologi (Rontgen, USG)</span>
                </label>
              </div>
            </div>

            {/* E-Resep Obat */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center space-x-1.5">
                <Pill className="w-4 h-4 text-teal-500" />
                <span>E-Resep Elektronik (Integrasi Farmasi & Billing)</span>
              </h4>

              {/* Drug Selection Form (Only for Doctor) */}
              {(isDokter || isAdmin) && kunjungan.status !== 'selesai' && (
                <div className="flex gap-2 mb-4 items-end">
                  <div className="flex-1">
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">Cari & Pilih Obat</label>
                    <select
                      value={selectedObatId}
                      onChange={(e) => setSelectedObatId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                    >
                      <option value="">-- Pilih Obat --</option>
                      {obats.map((o) => (
                        <option key={o.id} value={o.id} disabled={o.stok <= 0}>
                          {o.nama_obat} ({o.stok} {o.satuan}) - Rp {o.harga}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-20">
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">Jumlah</label>
                    <input
                      type="number"
                      min={1}
                      value={obatQty}
                      onChange={(e) => setObatQty(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDrug}
                    className="p-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-500/10 rounded-xl transition cursor-pointer"
                  >
                    <PlusCircle className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Selected Drug List */}
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-2">
                {resepList.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800 last:border-0 text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">{item.nama}</span>
                    <div className="flex items-center space-x-3">
                      <span>{item.jumlah} {item.satuan}</span>
                      {(isDokter || isAdmin) && kunjungan.status !== 'selesai' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDrug(index)}
                          className="text-rose-500 hover:text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {resepList.length === 0 && (
                  <p className="text-center text-slate-400 py-2">Belum ada obat yang diresepkan.</p>
                )}
              </div>
            </div>

            {/* Save / Complete Examination Button */}
            {(isDokter || isAdmin) && kunjungan.status !== 'selesai' && (
              <button
                onClick={handleSubmitExamination}
                disabled={isLoading}
                className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Selesaikan & Terbitkan RME</span>
              </button>
            )}

            {/* Display Completed Record details */}
            {kunjungan.status === 'selesai' && (
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-xs text-emerald-800 dark:text-emerald-400 font-semibold text-center">
                Pemeriksaan Medis Telah Selesai. Seluruh data rekam medis telah dikunci dan disinkronkan.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
