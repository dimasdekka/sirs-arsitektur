'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import * as z from 'zod';

export async function dispenseResep(resepId: string) {
  try {
    const resep = await prisma.resep.findUnique({
      where: { id: resepId },
      include: {
        items: {
          include: { obat: true }
        }
      }
    });

    if (!resep) {
      return { success: false, error: 'Resep tidak ditemukan.' };
    }

    if (resep.status === 'diserahkan') {
      return { success: false, error: 'Resep ini sudah diserahkan.' };
    }

    // 1. Validate Stock first
    for (const item of resep.items) {
      if (item.obat.stok < item.jumlah) {
        return {
          success: false,
          error: `Stok obat ${item.obat.nama_obat} tidak mencukupi (Tersisa: ${item.obat.stok} ${item.obat.satuan}, Dibutuhkan: ${item.jumlah}).`
        };
      }
    }

    // 2. Deduct Stock and update status
    await prisma.$transaction(async (tx) => {
      for (const item of resep.items) {
        await tx.obat.update({
          where: { id: item.obat_id },
          data: {
            stok: {
              decrement: item.jumlah
            }
          }
        });
      }

      await tx.resep.update({
        where: { id: resepId },
        data: {
          status: 'diserahkan'
        }
      });
    });

    revalidatePath('/farmasi/resep');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Dispense Resep error:', err);
    return { success: false, error: 'Gagal memproses penyerahan obat.' };
  }
}

const obatSchema = z.object({
  nama_obat: z.string().min(2, 'Nama obat minimal 2 karakter.'),
  satuan: z.string().min(1, 'Satuan wajib diisi (misal: tablet, botol).'),
  stok: z.number().int().min(0, 'Stok minimal 0.'),
  harga: z.number().min(0, 'Harga minimal 0.')
});

export async function createObat(data: any) {
  try {
    const validated = obatSchema.parse(data);

    const obat = await prisma.obat.create({
      data: {
        nama_obat: validated.nama_obat,
        satuan: validated.satuan,
        stok: validated.stok,
        harga: validated.harga
      }
    });

    revalidatePath('/farmasi/obat');
    return { success: true, data: obat };
  } catch (err: any) {
    console.error('Create Obat error:', err);
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0].message };
    }
    if (err.code === 'P2002') {
      return { success: false, error: 'Nama obat sudah ada.' };
    }
    return { success: false, error: 'Gagal menambahkan obat.' };
  }
}

export async function updateObat(id: string, stok: number, harga: number) {
  try {
    await prisma.obat.update({
      where: { id },
      data: { stok, harga }
    });

    revalidatePath('/farmasi/obat');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Update Obat error:', err);
    return { success: false, error: 'Gagal memperbarui obat.' };
  }
}
