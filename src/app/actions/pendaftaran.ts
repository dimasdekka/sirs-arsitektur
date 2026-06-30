'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import * as z from 'zod';

const pasienSchema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter.'),
  nik: z.string().length(16, 'NIK harus tepat 16 digit.'),
  tgl_lahir: z.string().min(1, 'Tanggal lahir wajib diisi.'),
  jenis_kelamin: z.string().min(1, 'Pilih jenis kelamin.'),
  alamat: z.string().min(5, 'Alamat minimal 5 karakter.'),
  no_bpjs: z.string().optional().or(z.literal(''))
});

export async function registerPasien(data: any) {
  try {
    const validated = pasienSchema.parse(data);

    // Generate RM Number (find last no_rm, extract number, increment)
    const lastPasien = await prisma.pasien.findFirst({
      orderBy: { no_rm: 'desc' }
    });

    let nextNumber = 1;
    if (lastPasien && lastPasien.no_rm.startsWith('RM-')) {
      const match = lastPasien.no_rm.match(/RM-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }

    const nextRm = `RM-${nextNumber.toString().padStart(6, '0')}`;

    const pasien = await prisma.pasien.create({
      data: {
        no_rm: nextRm,
        nama: validated.nama,
        nik: validated.nik,
        tgl_lahir: new Date(validated.tgl_lahir),
        jenis_kelamin: validated.jenis_kelamin,
        alamat: validated.alamat,
        no_bpjs: validated.no_bpjs || null
      }
    });

    revalidatePath('/pendaftaran');
    return { success: true, data: pasien };
  } catch (err: any) {
    console.error('Register Pasien error:', err);
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0].message };
    }
    if (err.code === 'P2002') {
      return { success: false, error: 'NIK sudah terdaftar dalam sistem.' };
    }
    return { success: false, error: 'Gagal mendaftarkan pasien.' };
  }
}

export async function createKunjungan(pasienId: string, jenis: string) {
  try {
    if (!pasienId || !jenis) {
      return { success: false, error: 'Data pasien dan jenis kunjungan diperlukan.' };
    }

    // Find a doctor to assign the visit to
    const dokter = await prisma.user.findFirst({
      where: { role: 'dokter' }
    });

    if (!dokter) {
      return { success: false, error: 'Tidak ada dokter spesialis yang bertugas.' };
    }

    // Create Kunjungan
    const kunjungan = await prisma.kunjungan.create({
      data: {
        pasien_id: pasienId,
        jenis,
        status: 'antrean',
        dokter_id: dokter.id
      }
    });

    // Automatically generate invoice in billing for registration / consultation fee
    const consultationFee = 50000;
    const tagihan = await prisma.tagihan.create({
      data: {
        kunjungan_id: kunjungan.id,
        total: consultationFee,
        metode_bayar: 'tunai', // Default, can be changed during checkout
        status: 'pending'
      }
    });

    await prisma.tagihanItem.create({
      data: {
        tagihan_id: tagihan.id,
        deskripsi: 'Jasa Konsultasi Dokter Spesialis',
        jumlah: 1,
        harga: consultationFee
      }
    });

    revalidatePath('/pendaftaran');
    revalidatePath('/dashboard');
    return { success: true, data: kunjungan };
  } catch (err: any) {
    console.error('Create Kunjungan error:', err);
    return { success: false, error: 'Gagal membuat kunjungan.' };
  }
}
