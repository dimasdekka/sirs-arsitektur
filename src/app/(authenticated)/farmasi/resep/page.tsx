import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import FarmasiResepClient from '@/components/FarmasiResepClient';

export default async function FarmasiResepPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'apoteker' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // Query all prescriptions (Resep) ordered by newest
  const reseps = await prisma.resep.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      kunjungan: {
        include: { pasien: true }
      },
      items: {
        include: { obat: true }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Depo Farmasi & Apotek</h2>
        <p className="text-xs text-slate-400">Verifikasi berkas e-resep masuk dari modul RME dokter, pencetakan etiket etikal, dan penyerahan obat ke pasien.</p>
      </div>

      <FarmasiResepClient reseps={reseps as any} />
    </div>
  );
}
