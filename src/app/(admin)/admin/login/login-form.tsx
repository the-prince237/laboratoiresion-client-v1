'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginAction, type LoginState } from './actions';

/**
 * `next` est lu côté serveur par la page et transmis en props : recourir à
 * `useSearchParams` ici ferait abandonner le prérendu du formulaire, qui
 * n'apparaîtrait qu'après hydratation.
 */
export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginState | undefined, FormData>(
    loginAction,
    undefined,
  );

  // La redirection a lieu côté client : le cookie de session est déjà posé par
  // l'action, et `router.replace` laisse le middleware revalider la cible.
  useEffect(() => {
    if (state?.ok) {
      router.replace(next?.startsWith('/admin') ? next : '/admin');
    }
  }, [state?.ok, router, next]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Adresse e-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          placeholder="prenom.nom@laboratoiresion.org"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state && !state.ok && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        <LogIn className="mr-2 h-4 w-4" />
        {pending ? 'Connexion…' : 'Se connecter'}
      </Button>
    </form>
  );
}
