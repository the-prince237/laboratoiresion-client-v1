import { AdminShell } from '@/components/admin';
import { ADMIN_NAV } from '@/lib/admin/nav';
import { requireAdmin } from '@/lib/auth/guard';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const items = ADMIN_NAV.filter((item) => !item.adminOnly || user.role === 'admin');

  return (
    <AdminShell items={items} user={user}>
      {children}
    </AdminShell>
  );
}
