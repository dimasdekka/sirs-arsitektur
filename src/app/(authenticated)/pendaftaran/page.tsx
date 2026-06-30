import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import PendaftaranClient from '@/components/PendaftaranClient';

interface PageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function PendaftaranPage({ searchParams }: PageProps) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'admin_pendaftaran' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  const params = await searchParams;
  const search = params.search || '';

  // Query patient list with search filter
  const pasiens = await prisma.pasien.findMany({
    where: search
      ? {
          OR: [
            { nama: { contains: search } },
            { no_rm: { contains: search } },
            { nik: { contains: search } }
          ]
        }
      : undefined,
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Loket Pendaftaran Pasien</h2>
        <p className="text-xs text-slate-400">Modul registrasi pasien baru, pembukaan rekam medis (RM), dan antrean dokter.</p>
      </div>

      <PendaftaranClient pasiens={pasiens} />
    </div>
  );
}
