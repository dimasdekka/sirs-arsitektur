import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import LaporanClient from '@/components/LaporanClient';

export default async function LaporanPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'manajemen' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // 1. Calculate visits and revenue history (last 7 days)
  const visitsAndRevenue = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    // Kunjungan count on this day
    const visitsCount = await prisma.kunjungan.count({
      where: {
        tgl_kunjungan: {
          gte: date,
          lt: nextDate
        }
      }
    });

    // Revenue lunas on this day
    const revenueSum = await prisma.tagihan.aggregate({
      _sum: { total: true },
      where: {
        status: 'lunas',
        createdAt: {
          gte: date,
          lt: nextDate
        }
      }
    });

    visitsAndRevenue.push({
      label: date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
      kunjungan: visitsCount,
      pendapatan: revenueSum._sum.total || 0
    });
  }

  // 2. Payment methods stats (BPJS vs Tunai lunas bills)
  const bpjsCount = await prisma.tagihan.count({
    where: { metode_bayar: 'bpjs', status: 'lunas' }
  });
  const tunaiCount = await prisma.tagihan.count({
    where: { metode_bayar: 'tunai', status: 'lunas' }
  });

  const paymentStats = [
    { name: 'BPJS Kesehatan', value: bpjsCount },
    { name: 'Tunai / Umum', value: tunaiCount }
  ];

  // 3. Visit types distribution (rajal, igd, ranap)
  const rajalCount = await prisma.kunjungan.count({ where: { jenis: 'rajal' } });
  const igdCount = await prisma.kunjungan.count({ where: { jenis: 'igd' } });
  const ranapCount = await prisma.kunjungan.count({ where: { jenis: 'ranap' } });

  const data = {
    visitsAndRevenue,
    paymentStats,
    kunjunganStats: {
      rajal: rajalCount,
      igd: igdCount,
      ranap: ranapCount
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard Pelaporan Eksekutif</h2>
        <p className="text-xs text-slate-400">Analisis kinerja rumah sakit. Pantau grafik harian tingkat kunjungan, perolehan pendapatan, penjaminan, dan utilitas kamar rawat inap.</p>
      </div>

      <LaporanClient data={data} />
    </div>
  );
}
