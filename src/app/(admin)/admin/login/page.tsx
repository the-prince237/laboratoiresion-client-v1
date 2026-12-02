import { LoginForm } from './login-form';

export const metadata = { title: 'Connexion | Administration SION' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border bg-background p-8 shadow-sm">
        <div className="mb-8 flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Laboratoire SION
          </p>
          <h1 className="text-2xl font-bold">Administration du contenu</h1>
          <p className="text-sm text-muted-foreground">
            Connectez-vous pour gérer les articles, examens, services et agences.
          </p>
        </div>

        <LoginForm next={next} />
      </div>
    </main>
  );
}
