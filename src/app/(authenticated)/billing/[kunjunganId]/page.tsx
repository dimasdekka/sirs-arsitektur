import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import BillingCheckoutClient from '@/components/BillingCheckoutClient';

interface PageProps {
  params: Promise<{ kunjunganId: string }>;
}

export default async function BillingDetailPage({ params }: PageProps) {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission
  if (user.role !== 'kasir' && user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  const { kunjunganId } = await params;

  // Query Tagihan details associated with the kunjunganId
  const tagihan = await prisma.tagihan.findUnique({
    where: { kunjungan_id: kunjunganId },
    include: {
      items: true,
      kunjungan: {
        include: { pasien: true }
      }
    }
  });

  if (!tagihan) {
    redirect('/billing');
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Proses Checkout Tagihan</h2>
        <p className="text-xs text-slate-400">Verifikasi rincian konsultasi dan resep obat pasien. Lakukan checkout tunai atau jaminan BPJS Kesehatan.</p>
      </div>

      <BillingCheckoutClient tagihan={tagihan as any} />
    </div>
  );
}
