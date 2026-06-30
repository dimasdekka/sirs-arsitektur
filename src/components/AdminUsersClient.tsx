'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createUser, deleteUser } from '@/app/actions/admin';
import { Users, UserPlus, Trash2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface User {
  id: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
}

interface AdminUsersClientProps {
  users: User[];
  currentUserId: string;
}

const userSchema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
  role: z.string().min(1, 'Pilih role staf.')
});

type UserFormValues = z.infer<typeof userSchema>;

export default function AdminUsersClient({ users, currentUserId }: AdminUsersClientProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      nama: '',
      email: '',
      password: '',
      role: 'dokter'
    }
  });

  const onAddSubmit = async (data: UserFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await createUser(data);
      if (res.success && res.data) {
        setSuccessMsg(`Akun staf ${res.data.nama} berhasil dibuat!`);
        reset();
        setIsAdding(false);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal membuat akun.');
      }
    } catch (e) {
      setErrorMsg('Terjadi kesalahan jaringan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus akun staf ${userName}? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await deleteUser(userId);
      if (res.success) {
        setSuccessMsg(`Akun staf ${userName} berhasil dihapus.`);
        router.refresh();
      } else {
        setErrorMsg(res.error || 'Gagal menghapus akun.');
      }
    } catch (e) {
      setErrorMsg('Gagal memproses penghapusan.');
    } finally {
      setIsLoading(false);
    }
  };

  const roleLabels: { [key: string]: string } = {
    admin_pendaftaran: 'Pendaftaran / Loket',
    dokter: 'Dokter Spesialis',
    perawat: 'Perawat / Medis Pendukung',
    apoteker: 'Apoteker / Farmasi',
    kasir: 'Kasir / Keuangan',
    manajemen: 'Direksi / Manajemen',
    superadmin: 'IT / Super Admin'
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
        {/* User list table (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2.5">
              <Users className="w-5 h-5 text-teal-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Daftar Akun Pengguna Staf</h3>
            </div>
            <button
              onClick={() => {
                setIsAdding(!isAdding);
                setSuccessMsg(null);
                setErrorMsg(null);
              }}
              className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-white bg-teal-500 hover:bg-teal-600 rounded-xl transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isAdding ? 'Lihat Pengguna' : 'Tambah Staf'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                  <th className="py-2.5">Nama Staf</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Wewenang / Role</th>
                  <th className="py-2.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-3 font-semibold text-slate-800 dark:text-white">
                      {u.nama} {u.id === currentUserId ? '(Anda)' : ''}
                    </td>
                    <td className="py-3 text-slate-400">{u.email}</td>
                    <td className="py-3 font-medium text-teal-600 dark:text-teal-400 capitalize">
                      {roleLabels[u.role] || u.role}
                    </td>
                    <td className="py-3 text-right">
                      {u.id !== currentUserId ? (
                        <button
                          onClick={() => handleDelete(u.id, u.nama)}
                          disabled={isLoading}
                          className="p-1.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 rounded-lg transition cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">Aktif</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add User panel (4 cols) */}
        <div className="lg:col-span-4">
          {isAdding ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-scale-up space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Daftarkan Akun Staf Baru</h3>
              <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nama Lengkap Staf</label>
                  <input
                    type="text"
                    {...register('nama')}
                    placeholder="Contoh: Apoteker Sarah"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  />
                  {errors.nama && <p className="text-rose-500 text-[10px] mt-0.5">{errors.nama.message}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Alamat Email Staf</label>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="nama@harapansehat.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  />
                  {errors.email && <p className="text-rose-500 text-[10px] mt-0.5">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Kata Sandi Awal</label>
                  <input
                    type="password"
                    {...register('password')}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  />
                  {errors.password && <p className="text-rose-500 text-[10px] mt-0.5">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Wewenang / Hak Akses (Role)</label>
                  <select
                    {...register('role')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs focus:outline-none"
                  >
                    <option value="admin_pendaftaran">Pendaftaran / Loket</option>
                    <option value="dokter">Dokter Spesialis</option>
                    <option value="perawat">Perawat / Vital Signs</option>
                    <option value="apoteker">Apoteker / Farmasi</option>
                    <option value="kasir">Kasir / Billing Keuangan</option>
                    <option value="manajemen">Direksi / Manajemen</option>
                    <option value="superadmin">IT / Super Admin</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition cursor-pointer"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Daftarkan Pengguna</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-gradient-to-tr from-slate-800 to-slate-900 text-slate-300 border border-slate-800 rounded-3xl p-6 shadow-sm text-center">
              <Users className="w-8 h-8 text-teal-400 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-white">Manajemen Pengguna</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Kelola hak akses pengguna sistem informasi rumah sakit. Anda dapat mendaftarkan staf baru untuk masing-masing unit layanan, atau mencabut hak akses staf lama.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
