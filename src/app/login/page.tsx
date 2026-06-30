'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { loginStaf } from '@/app/actions/auth';
import { HeartPulse, KeyRound, Mail, AlertCircle, Loader2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email({ message: 'Format email tidak valid.' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter.' })
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await loginStaf(data.email, data.password);
      if (result.success) {
        router.push('/dashboard');
        router.refresh();
      } else {
        setErrorMessage(result.error || 'Login gagal.');
        setIsLoading(false);
      }
    } catch (error) {
      setErrorMessage('Terjadi kesalahan koneksi.');
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (email: string, pass: string) => {
    setValue('email', email);
    setValue('password', pass);
    onSubmit({ email, password: pass });
  };

  const demoAccounts = [
    { role: 'Pendaftaran', email: 'pendaftaran@harapansehat.com', pass: 'pendaftaran123', color: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
    { role: 'Dokter', email: 'dokter@harapansehat.com', pass: 'dokter123', color: 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/20' },
    { role: 'Perawat', email: 'perawat@harapansehat.com', pass: 'perawat123', color: 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' },
    { role: 'Apoteker', email: 'apoteker@harapansehat.com', pass: 'apoteker123', color: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/20' },
    { role: 'Kasir', email: 'kasir@harapansehat.com', pass: 'kasir123', color: 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/20' },
    { role: 'Manajemen', email: 'manajemen@harapansehat.com', pass: 'manajemen123', color: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20' },
    { role: 'Super Admin', email: 'superadmin@harapansehat.com', pass: 'admin123', color: 'bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-500/20' }
  ];

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-radial from-slate-50 to-slate-200 dark:from-slate-900 dark:to-slate-950 p-4 md:p-8">
      <div className="w-full max-w-5xl grid md:grid-cols-12 gap-8 items-center">
        {/* Left branding panel */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-6 text-center md:text-left pr-4">
          <div className="flex items-center justify-center md:justify-start space-x-3.5">
            <div className="p-3 bg-teal-500 rounded-2xl shadow-xl shadow-teal-500/30 text-white flex items-center justify-center">
              <HeartPulse className="w-10 h-10 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-3xl tracking-tight text-slate-800 dark:text-white leading-none">SIRS</h1>
              <p className="text-sm font-semibold text-teal-600 dark:text-teal-400 tracking-wider uppercase mt-1">RSU Harapan Sehat</p>
            </div>
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100">Sistem Informasi Rumah Sakit Terintegrasi</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 leading-relaxed">
              Selamat datang di portal pelayanan klinis terpadu. Hubungkan Pendaftaran, Rekam Medis Elektronik (RME), Farmasi, dan Billing dalam satu alur data real-time.
            </p>
          </div>
          <div className="hidden md:block border-t border-slate-200 dark:border-slate-800 pt-6">
            <p className="text-xs text-slate-400 leading-normal">
              Prototipe ini dirancang untuk simulasi tugas proyek kelompok arsitektur IT. Seluruh alur data disimulasikan secara real-time.
            </p>
          </div>
        </div>

        {/* Right login panel */}
        <div className="md:col-span-7 bg-white/70 dark:bg-slate-900/60 backdrop-blur-lg border border-white/40 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl shadow-slate-200/50 dark:shadow-none">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Masuk ke Portal Staf</h3>
            <p className="text-slate-400 text-xs mt-1">Gunakan akun terdaftar Anda atau pilih salah satu pintasan demo di bawah ini.</p>
          </div>

          {errorMessage && (
            <div className="mb-5 flex items-center space-x-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Alamat Email Staf</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="name@harapansehat.com"
                  {...register('email')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-600"
                />
              </div>
              {errors.email && <p className="text-rose-500 text-[11px] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Kata Sandi</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-600"
                />
              </div>
              {errors.password && <p className="text-rose-500 text-[11px] mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/35 transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Masuk Sekarang</span>
              )}
            </button>
          </form>

          {/* Quick Login Shortcuts */}
          <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3.5">Pintasan Login Demo (1-Click)</h4>
            <div className="flex flex-wrap gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  onClick={() => handleQuickLogin(account.email, account.pass)}
                  disabled={isLoading}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-200 cursor-pointer ${account.color} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {account.role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
