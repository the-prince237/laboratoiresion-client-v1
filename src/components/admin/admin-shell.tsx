'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { resolveIcon } from '@/lib/icons/registry';
import type { AdminNavItem } from '@/lib/admin/nav';

export type AdminShellProps = {
  items: AdminNavItem[];
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
};

function NavLinks({ items, onNavigate }: { items: AdminNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = resolveIcon(item.icon);
        // `/admin` ne doit pas rester actif sur les sous-sections.
        const active =
          item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
              active
                ? 'bg-primary/10 font-semibold text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex flex-col">
              <span>{item.label}</span>
              <span className="text-xs font-normal opacity-70">{item.description}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ items, user, children }: AdminShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Barre supérieure mobile */}
      <div className="flex items-center justify-between border-b bg-background px-4 py-3 lg:hidden">
        <span className="font-bold">Administration SION</span>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-md p-2 hover:bg-muted"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={cn(
          'w-full shrink-0 border-b bg-background px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r lg:px-5 lg:py-6',
          menuOpen ? 'block' : 'hidden lg:block',
        )}
      >
        <div className="hidden lg:mb-8 lg:block">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Laboratoire SION
          </p>
          <p className="text-lg font-bold">Administration</p>
        </div>

        <NavLinks items={items} onNavigate={() => setMenuOpen(false)} />

        <div className="mt-6 border-t pt-4 lg:absolute lg:bottom-6 lg:w-[calc(100%-2.5rem)]">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
            {user.role === 'admin' ? 'Administrateur' : 'Éditeur'}
          </p>
          <form action="/admin/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-10">{children}</main>
    </div>
  );
}
