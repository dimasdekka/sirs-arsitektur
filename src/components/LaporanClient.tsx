'use client';

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, Users, Bed, CreditCard, Activity } from 'lucide-react';

interface LaporanData {
  visitsAndRevenue: {
    label: string;
    kunjungan: number;
    pendapatan: number;
  }[];
  paymentStats: {
    name: string;
    value: number;
  }[];
  kunjunganStats: {
    rajal: number;
    igd: number;
    ranap: number;
  };
}

interface LaporanClientProps {
  data: LaporanData;
}

export default function LaporanClient({ data }: LaporanClientProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Activity className="w-8 h-8 text-teal-500 animate-spin" />
      </div>
    );
  }

  // Bed Occupancy Simulation Data
  const bedStats = {
    total: 250,
    occupied: 184,
    vacant: 66,
    occupancyRate: 73.6
  };

  const COLORS = ['#14b8a6', '#3b82f6', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-8">
      {/* Top Aggregated Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Beds okupansi */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Okupansi Bed (BOR)</span>
            <Bed className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{bedStats.occupancyRate}%</h3>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
              <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${bedStats.occupancyRate}%` }}></div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Terisi: {bedStats.occupied} bed / Kosong: {bedStats.vacant} bed</p>
          </div>
        </div>

        {/* Rajal Visits */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rawat Jalan (Rajal)</span>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{data.kunjunganStats.rajal}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Total pasien terlayani</p>
          </div>
        </div>

        {/* IGD Visits */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Instalasi Gawat Darurat (IGD)</span>
            <Users className="w-5 h-5 text-rose-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{data.kunjunganStats.igd}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Pasien penanganan darurat</p>
          </div>
        </div>

        {/* Ranap Visits */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rawat Inap (Ranap)</span>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
          <div className="mt-3">
            <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white">{data.kunjunganStats.ranap}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Tingkat hunian inap</p>
          </div>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Visit Chart (Left) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="w-5 h-5 text-teal-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Tren Kunjungan Pasien (7 Hari Terakhir)</h3>
          </div>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.visitsAndRevenue}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="kunjungan" name="Kunjungan" stroke="#14b8a6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Chart (Right) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Grafik Pendapatan Kumulatif (Rupiah)</h3>
          </div>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.visitsAndRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(value) => `Rp ${value.toLocaleString()}`} />
                <Tooltip formatter={(value) => value !== undefined && value !== null ? `Rp ${value.toLocaleString()}` : ''} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="pendapatan" name="Pendapatan" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom split: payment method vs Bed occupancy graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Payment Methods (5 Cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2 mb-6">
            <CreditCard className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white font-sans">Metode Penjaminan Klaim (Lunas)</h3>
          </div>
          <div className="h-64 flex flex-col justify-center items-center">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.paymentStats}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.paymentStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Custom Legend */}
            <div className="flex justify-center space-x-6 text-xs font-semibold">
              {data.paymentStats.map((entry, index) => (
                <div key={entry.name} className="flex items-center space-x-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></span>
                  <span className="text-slate-600 dark:text-slate-300 capitalize">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bed occupancy visual representation (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-6">
              <Bed className="w-5 h-5 text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Distribusi Kamar Rawat Inap (Simulasi)</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Tingkat okupansi tempat tidur (Bed Occupancy Ratio - BOR) merupakan indikator kinerja utama manajemen pelayanan rawat inap rumah sakit. Standar ideal menurut Kemenkes RI adalah 60% - 85%.
            </p>

            <div className="space-y-4">
              {/* Kelas VIP */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Ruang VIP (Kapasitas: 20 bed)</span>
                  <span className="text-slate-500">Terisi: 14 bed (70%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>

              {/* Kelas 1 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Kelas I (Kapasitas: 50 bed)</span>
                  <span className="text-slate-500">Terisi: 38 bed (76%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '76%' }}></div>
                </div>
              </div>

              {/* Kelas 2 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Kelas II (Kapasitas: 80 bed)</span>
                  <span className="text-slate-500">Terisi: 62 bed (77.5%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '77.5%' }}></div>
                </div>
              </div>

              {/* Kelas 3 */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Kelas III (Kapasitas: 100 bed)</span>
                  <span className="text-slate-500">Terisi: 70 bed (70%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 mt-6 pt-4 text-[10px] text-slate-400 text-center">
            Pimpinan Manajemen Rumah Sakit • Dashboard Analitis Eksekutif
          </div>
        </div>
      </div>
    </div>
  );
}
