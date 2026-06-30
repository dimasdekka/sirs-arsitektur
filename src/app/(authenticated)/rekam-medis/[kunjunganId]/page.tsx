import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import RmeExaminationClient from '@/components/RmeExaminationClient';

interface PageProps {
  params: Promise<{ kunjunganId: string }>;
}

export default async function RekamMedisDetailPage({ params }: PageProps) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'dokter' && user.role !== 'perawat' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  const { kunjunganId } = await params;

  // Query Kunjungan details
  const kunjungan = await prisma.kunjungan.findUnique({
    where: { id: kunjunganId },
    include: {
      pasien: true,
      rekamMedis: true
    }
  });

  if (!kunjungan) {
    redirect('/rekam-medis/antrean');
  }

  // Query Master Obats for doctor to prescribe
  const obats = await prisma.obat.findMany({
    orderBy: { nama_obat: 'asc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Lembar Pemeriksaan Klinis (RME)</h2>
        <p className="text-xs text-slate-400">Modul pelayanan terpadu. Masukkan anamnesis keluhan pasien, diagnosis klinis, dan e-resep obat.</p>
      </div>

      <RmeExaminationClient
        kunjungan={kunjungan}
        obats={obats}
        userRole={user.role}
      />
    </div>
  );
}
