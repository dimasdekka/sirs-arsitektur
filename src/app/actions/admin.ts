'use server';

import { prisma } from '@/lib/db';
import { hashPassword, getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import * as z from 'zod';

const userSchema = z.object({
  nama: z.string().min(2, 'Nama minimal 2 karakter.'),
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
  role: z.string().min(1, 'Pilih role staf.')
});

export async function createUser(data: any) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'superadmin') {
      return { success: false, error: 'Tidak memiliki wewenang.' };
    }

    const validated = userSchema.parse(data);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase().trim() }
    });

    if (existingUser) {
      return { success: false, error: 'Alamat email sudah terdaftar.' };
    }

    const hashedPassword = hashPassword(validated.password);

    const newUser = await prisma.user.create({
      data: {
        nama: validated.nama,
        email: validated.email.toLowerCase().trim(),
        password: hashedPassword,
        role: validated.role
      }
    });

    revalidatePath('/admin/users');
    revalidatePath('/dashboard');
    return { success: true, data: newUser };
  } catch (err: any) {
    console.error('Create User error:', err);
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0].message };
    }
    return { success: false, error: 'Gagal membuat akun staf baru.' };
  }
}

export async function deleteUser(userId: string) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'superadmin') {
      return { success: false, error: 'Tidak memiliki wewenang.' };
    }

    if (session.id === userId) {
      return { success: false, error: 'Anda tidak dapat menghapus akun Anda sendiri.' };
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    revalidatePath('/admin/users');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (err: any) {
    console.error('Delete User error:', err);
    return { success: false, error: 'Gagal menghapus akun staf.' };
  }
}
