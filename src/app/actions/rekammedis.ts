'use server';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function saveAnamnesis(kunjunganId: string, anamnesis: string) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'perawat' && session.role !== 'dokter' && session.role !== 'superadmin')) {
      return { success: false, error: 'Tidak memiliki wewenang.' };
    }

    if (!anamnesis.trim()) {
      return { success: false, error: 'Anamnesis tidak boleh kosong.' };
    }

    // Check if Rekam Medis already exists
    const existingRM = await prisma.rekamMedis.findUnique({
      where: { kunjungan_id: kunjunganId }
    });

    if (existingRM) {
      await prisma.rekamMedis.update({
        where: { kunjungan_id: kunjunganId },
        data: { anamnesis }
      });
    } else {
      await prisma.rekamMedis.create({
        data: {
          kunjungan_id: kunjunganId,
          anamnesis,
          diagnosis: '',
          catatan_dokter: '',
          created_by: session.id
        }
      });
    }

    // Set kunjungan status to 'diperiksa'
    await prisma.kunjungan.update({
      where: { id: kunjunganId },
      data: { status: 'diperiksa' }
    });

    revalidatePath(`/rekam-medis/${kunjunganId}`);
    revalidatePath('/rekam-medis/antrean');
    return { success: true };
  } catch (err: any) {
    console.error('Save Anamnesis error:', err);
    return { success: false, error: 'Gagal menyimpan anamnesis.' };
  }
}

export async function submitRME(
  kunjunganId: string,
  diagnosis: string,
  catatanDokter: string,
  resepItems: { obatId: string; jumlah: number }[],
  rujukans: { lab: boolean; radiologi: boolean }
) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'dokter' && session.role !== 'superadmin')) {
      return { success: false, error: 'Hanya dokter spesialis yang dapat melakukan tindakan ini.' };
    }

    if (!diagnosis.trim()) {
      return { success: false, error: 'Diagnosis wajib diisi.' };
    }

    // 1. Update/Create Rekam Medis
    const existingRM = await prisma.rekamMedis.findUnique({
      where: { kunjungan_id: kunjunganId }
    });

    if (existingRM) {
      await prisma.rekamMedis.update({
        where: { kunjungan_id: kunjunganId },
        data: {
          diagnosis,
          catatan_dokter: catatanDokter,
          created_by: session.id
        }
      });
    } else {
      await prisma.rekamMedis.create({
        data: {
          kunjungan_id: kunjunganId,
          anamnesis: 'Tidak ada catatan anamnesis perawat.',
          diagnosis,
          catatan_dokter: catatanDokter,
          created_by: session.id
        }
      });
    }

    // 2. Handle Resep (jika ada item obat)
    if (resepItems.length > 0) {
      const resep = await prisma.resep.create({
        data: {
          kunjungan_id: kunjunganId,
          dokter_id: session.id,
          status: 'pending'
        }
      });

      for (const item of resepItems) {
        await prisma.resepItem.create({
          data: {
            resep_id: resep.id,
            obat_id: item.obatId,
            jumlah: item.jumlah
          }
        });
      }
    }

    // 3. Handle Rujukan Penunjang
    if (rujukans.lab) {
      await prisma.rujukanPenunjang.create({
        data: { kunjungan_id: kunjunganId, jenis: 'lab', status: 'pending' }
      });
    }
    if (rujukans.radiologi) {
      await prisma.rujukanPenunjang.create({
        data: { kunjungan_id: kunjunganId, jenis: 'radiologi', status: 'pending' }
      });
    }

    // 4. Update Billing Invoice
    const tagihan = await prisma.tagihan.findUnique({
      where: { kunjungan_id: kunjunganId }
    });

    if (tagihan) {
      let additionalTotal = 0;

      // Add medicines costs as billing items
      for (const item of resepItems) {
        const obat = await prisma.obat.findUnique({ where: { id: item.obatId } });
        if (obat) {
          const itemCost = obat.harga * item.jumlah;
          additionalTotal += itemCost;

          await prisma.tagihanItem.create({
            data: {
              tagihan_id: tagihan.id,
              deskripsi: `${obat.nama_obat} (${item.jumlah} ${obat.satuan})`,
              jumlah: item.jumlah,
              harga: obat.harga
            }
          });
        }
      }

      // Add penunjang costs
      if (rujukans.lab) {
        additionalTotal += 100000;
        await prisma.tagihanItem.create({
          data: {
            tagihan_id: tagihan.id,
            deskripsi: 'Pemeriksaan Laboratorium (Rujukan RME)',
            jumlah: 1,
            harga: 100000
          }
        });
      }
      if (rujukans.radiologi) {
        additionalTotal += 150000;
        await prisma.tagihanItem.create({
          data: {
            tagihan_id: tagihan.id,
            deskripsi: 'Pemeriksaan Radiologi/Rontgen (Rujukan RME)',
            jumlah: 1,
            harga: 150000
          }
        });
      }

      // Update Tagihan total
      await prisma.tagihan.update({
        where: { id: tagihan.id },
        data: {
          total: tagihan.total + additionalTotal
        }
      });
    }

    // 5. Update Kunjungan status to 'selesai'
    await prisma.kunjungan.update({
      where: { id: kunjunganId },
      data: { status: 'selesai' }
    });

    revalidatePath(`/rekam-medis/${kunjunganId}`);
    revalidatePath('/rekam-medis/antrean');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Submit RME error:', err);
    return { success: false, error: 'Gagal memproses RME.' };
  }
}
