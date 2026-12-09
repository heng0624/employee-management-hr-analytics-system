import { cn } from '@/lib/utils'

const toneByStatus: Record<string, string> = {
  Active: 'bg-success/10 text-success ring-success/20',
  Present: 'bg-success/10 text-success ring-success/20',
  Approved: 'bg-success/10 text-success ring-success/20',
  Probation: 'bg-primary/10 text-primary ring-primary/20',
  'Half Day': 'bg-primary/10 text-primary ring-primary/20',
  'On Leave': 'bg-chart-2/15 text-[oklch(0.45_0.1_230)] ring-chart-2/25',
  Late: 'bg-warning/15 text-[oklch(0.5_0.12_60)] ring-warning/30',
  Pending: 'bg-warning/15 text-[oklch(0.5_0.12_60)] ring-warning/30',
  Inactive: 'bg-muted text-muted-foreground ring-border',
  Absent: 'bg-destructive/10 text-destructive ring-destructive/20',
  Rejected: 'bg-destructive/10 text-destructive ring-destructive/20',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        toneByStatus[status] ?? 'bg-muted text-muted-foreground ring-border',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}
