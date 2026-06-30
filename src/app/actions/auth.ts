'use server';

import { logout as authLogout, hashPassword, setSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';

export async function handleLogout() {
  await authLogout();
  redirect('/login');
}

export async function loginStaf(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    if (!email || !password) {
      return { success: false, error: 'Email dan password wajib diisi.' };
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    });

    if (!user) {
      return { success: false, error: 'Email atau password salah.' };
    }

    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
      return { success: false, error: 'Email atau password salah.' };
    }

    // Set session cookie
    await setSession({
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role
    });

    return { success: true };
  } catch (err: any) {
    console.error('Login action error:', err);
    return { success: false, error: 'Terjadi kesalahan sistem, silakan coba lagi.' };
  }
}
