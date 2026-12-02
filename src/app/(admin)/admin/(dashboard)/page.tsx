import Link from 'next/link';
import { AlertTriangle, ArrowRight, Database } from 'lucide-react';
import { PageHeader } from '@/components/admin';
import { getContentStats } from '@/lib/admin/stats';
import { requireAdmin } from '@/lib/auth/guard';

export const metadata = { title: 'Tableau de bord | Administration SION' };

type Tile = { label: string; value: number; href: string; detail?: string };

export default async function DashboardPage() {
  const user = await requireAdmin();
  const result = await getContentStats();

  if (!result.ok) {
    return (
      <>
        <PageHeader title={`Bonjour ${user.name.split(' ')[0]}`} />
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-semibold">Base de données injoignable</p>
            <p>{result.message}</p>
            <p className="text-destructive/80">
              Vérifiez <code>MONGODB_URI</code> puis rechargez cette page.
            </p>
          </div>
        </div>
      </>
    );
  }

  const { stats, dbName } = result;

  const tiles: Tile[] = [
    {
      label: 'Sections de blog',
      value: stats.blogSections,
      href: '/admin/blogs',
      detail: `${stats.blogArticles} article${stats.blogArticles > 1 ? 's' : ''}`,
    },
    {
      label: "Catégories d'examens",
      value: stats.examCategories,
      href: '/admin/exams',
      detail: `${stats.examRows} ligne${stats.examRows > 1 ? 's' : ''}`,
    },
    { label: 'Services', value: stats.services, href: '/admin/services' },
    { label: 'Unités de recherche', value: stats.researchUnits, href: '/admin/research' },
    { label: 'Agences', value: stats.agencies, href: '/admin/contacts' },
    { label: 'Fichiers médias', value: stats.mediaFiles, href: '/admin/media' },
  ];

  return (
    <>
      <PageHeader
        title={`Bonjour ${user.name.split(' ')[0]}`}
        description="Tout le contenu éditorial du site est géré depuis cet espace. Chaque enregistrement met immédiatement à jour les pages publiques."
      />

      {stats.blogSections === 0 && stats.examCategories === 0 && (
        <div className="mb-6 rounded-xl border border-primary/40 bg-primary/5 p-4 text-sm">
          <p className="font-semibold">La base est vide.</p>
          <p className="text-muted-foreground">
            Lancez <code>npm run seed</code> pour importer le contenu existant du site (FR + EN),
            ou créez vos premières entrées directement ici.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <Link
            key={tile.href + tile.label}
            href={tile.href}
            className="group flex flex-col gap-1 rounded-xl border bg-background p-5 transition-colors hover:border-primary"
          >
            <span className="text-sm text-muted-foreground">{tile.label}</span>
            <span className="text-3xl font-bold">{tile.value}</span>
            {tile.detail && <span className="text-xs text-muted-foreground">{tile.detail}</span>}
            <span className="mt-2 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Gérer <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <Database className="h-3.5 w-3.5" />
        Connecté à la base <code>{dbName}</code>
      </p>
    </>
  );
}
