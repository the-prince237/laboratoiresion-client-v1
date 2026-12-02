import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatusMessageProps = {
  status: { ok: boolean; message: string } | null | undefined;
  className?: string;
};

export function StatusMessage({ status, className }: StatusMessageProps) {
  if (!status?.message) return null;

  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-start gap-2 rounded-md border p-3 text-sm',
        status.ok
          ? 'border-primary/40 bg-primary/10 text-primary'
          : 'border-destructive/40 bg-destructive/10 text-destructive',
        className,
      )}
    >
      {status.ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>{status.message}</span>
    </p>
  );
}
