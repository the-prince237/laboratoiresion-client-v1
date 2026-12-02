'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConfirmButton, EmptyState, StatusMessage } from '@/components/admin';
import { stripRichText } from '@/lib/rich-text';
import type { AdminService } from '@/lib/admin/repository';
import { deleteService } from './actions';

export function ServicesTable({ services }: { services: AdminService[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  if (services.length === 0) {
    return (
      <EmptyState
        title="Aucun service"
        description="Créez un service : bandeau, cartes d'examens mis en avant et questions fréquentes."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <StatusMessage status={status} />

      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Cartes</TableHead>
              <TableHead>FAQ</TableHead>
              <TableHead>État</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {stripRichText(service.title.fr) || service.tag}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      /services/{service.tag}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{service.content.items.length}</TableCell>
                <TableCell className="text-sm">{service.content.faq.length}</TableCell>
                <TableCell>
                  {service.isActive ? (
                    <Badge variant="secondary">Visible</Badge>
                  ) : (
                    <Badge variant="outline">Masqué</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/services/${service.tag}`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </Link>
                    </Button>
                    <ConfirmButton
                      label="Supprimer"
                      title={`Supprimer « ${stripRichText(service.title.fr) || service.tag} » ?`}
                      description="La page /services/… ne sera plus accessible. Les liens du menu et du pied de page qui la visent renverront une page introuvable."
                      onConfirm={() => deleteService(service.tag)}
                      onDone={(result) => {
                        setStatus(result);
                        if (result.ok) router.refresh();
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
