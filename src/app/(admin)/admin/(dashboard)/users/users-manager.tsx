'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConfirmButton, StatusMessage } from '@/components/admin';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/password-policy';
import type { AdminUserView } from '@/lib/auth/users';
import { createAdminUser, deleteAdminUser, updateAdminUser } from './actions';

type Draft = {
  email: string;
  name: string;
  role: 'admin' | 'editor';
  isActive: boolean;
  password: string;
};

export function UsersManager({
  users,
  currentUserId,
}: {
  users: AdminUserView[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminUserView | null>(null);
  const [open, setOpen] = useState(false);
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [dialogStatus, setDialogStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState<Draft>({
    email: '',
    name: '',
    role: 'editor',
    isActive: true,
    password: '',
  });

  const key = editing?.id ?? 'new';
  if (open && openedFor !== key) {
    setOpenedFor(key);
    setDraft({
      email: editing?.email ?? '',
      name: editing?.name ?? '',
      role: editing?.role ?? 'editor',
      isActive: editing?.isActive ?? true,
      password: '',
    });
    setDialogStatus(null);
  }
  if (!open && openedFor !== null) setOpenedFor(null);

  const submit = () =>
    start(async () => {
      const result = editing
        ? await updateAdminUser({
            id: editing.id,
            name: draft.name,
            role: draft.role,
            isActive: draft.isActive,
            password: draft.password,
          })
        : await createAdminUser({
            email: draft.email,
            name: draft.name,
            password: draft.password,
            role: draft.role,
          });

      setDialogStatus(result);
      if (result.ok) {
        setStatus(result);
        router.refresh();
        setOpen(false);
      }
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouveau compte
        </Button>
      </div>

      <StatusMessage status={status} />

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Compte</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Dernière connexion</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {user.name}
                      {user.id === currentUserId && (
                        <span className="ml-2 text-xs text-muted-foreground">(vous)</span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {user.role === 'admin' ? 'Administrateur' : 'Éditeur'}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleString('fr-FR')
                    : 'Jamais'}
                </TableCell>
                <TableCell>
                  {user.isActive ? (
                    <Badge variant="secondary">Actif</Badge>
                  ) : (
                    <Badge variant="outline">Désactivé</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(user);
                        setOpen(true);
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                    {user.id !== currentUserId && (
                      <ConfirmButton
                        label="Supprimer"
                        title={`Supprimer le compte ${user.email} ?`}
                        description="Cette personne perdra immédiatement l'accès à l'administration."
                        onConfirm={() => deleteAdminUser(user.id)}
                        onDone={(result) => {
                          setStatus(result);
                          if (result.ok) router.refresh();
                        }}
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Modifier ${editing.email}` : 'Nouveau compte'}</DialogTitle>
            <DialogDescription>
              Un éditeur gère tout le contenu ; un administrateur gère en plus les comptes.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <StatusMessage status={dialogStatus} />

            {!editing && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="user-email">
                  Adresse e-mail <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="user-email"
                  type="email"
                  value={draft.email}
                  onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                  placeholder="prenom.nom@laboratoiresion.org"
                />
                <p className="text-xs text-muted-foreground">
                  L&apos;adresse ne peut plus être modifiée ensuite.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="user-name">
                Nom complet <span className="text-destructive">*</span>
              </Label>
              <Input
                id="user-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="user-role">Rôle</Label>
              <select
                id="user-role"
                value={draft.role}
                onChange={(event) =>
                  setDraft({ ...draft, role: event.target.value as 'admin' | 'editor' })
                }
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="editor">Éditeur — contenu uniquement</option>
                <option value="admin">Administrateur — contenu et comptes</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="user-password">
                Mot de passe {!editing && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="user-password"
                type="password"
                autoComplete="new-password"
                value={draft.password}
                onChange={(event) => setDraft({ ...draft, password: event.target.value })}
                placeholder={editing ? 'Laisser vide pour ne pas changer' : ''}
              />
              <p className="text-xs text-muted-foreground">
                {MIN_PASSWORD_LENGTH} caractères minimum, avec au moins une lettre et un chiffre.
              </p>
            </div>

            {editing && (
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label htmlFor="user-active">Compte actif</Label>
                  <p className="text-xs text-muted-foreground">
                    Un compte désactivé ne peut plus se connecter.
                  </p>
                </div>
                <Switch
                  id="user-active"
                  checked={draft.isActive}
                  onCheckedChange={(isActive) => setDraft({ ...draft, isActive })}
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              Annuler
            </Button>
            <Button type="button" onClick={submit} disabled={pending}>
              {pending ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
