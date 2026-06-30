import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import FarmasiObatClient from '@/components/FarmasiObatClient';

export default async function FarmasiObatPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'apoteker' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // Query all drugs (Obat)
  const obats = await prisma.obat.findMany({
    orderBy: { nama_obat: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Inventarisasi & Stok Obat</h2>
        <p className="text-xs text-slate-400">Modul master data perbekalan farmasi. Pantau sisa stok, kelola satuan obat, dan atur tarif harga jual eceran.</p>
      </div>

      <FarmasiObatClient obats={obats} />
    </div>
  );
}
