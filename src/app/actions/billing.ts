'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function payInvoice(tagihanId: string, metodeBayar: string) {
  try {
    if (!tagihanId || !metodeBayar) {
      return { success: false, error: 'Data pembayaran tidak lengkap.' };
    }

    // Update Tagihan status to lunas
    await prisma.tagihan.update({
      where: { id: tagihanId },
      data: {
        status: 'lunas',
        metode_bayar: metodeBayar
      }
    });

    revalidatePath('/billing');
    revalidatePath(`/billing/${tagihanId}`); // actually it is by kunjungan_id or tagihanId, but let's revalidate all paths
    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Pay Invoice error:', err);
    return { success: false, error: 'Gagal memproses pembayaran.' };
  }
}
