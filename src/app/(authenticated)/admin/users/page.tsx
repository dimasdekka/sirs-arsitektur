import React from 'react';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { redirect } from 'next/navigation';
import AdminUsersClient from '@/components/AdminUsersClient';

export default async function AdminUsersPage() {
  const user = await getSession();

  if (!user) {
    redirect('/login');
  }

  // Check role permission (Superadmin only)
  if (user.role !== 'superadmin') {
    redirect('/dashboard');
  }

  // Query all users
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Kelola Akun Pengguna Staf</h2>
        <p className="text-xs text-slate-400">Modul administrator IT. Kelola kredensial login, wewenang unit pelayanan (RBAC), dan pemantauan akun aktif.</p>
      </div>

      <AdminUsersClient users={users} currentUserId={user.id} />
    </div>
  );
}
