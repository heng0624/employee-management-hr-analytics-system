import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { initials } from '@/lib/hr-data'
import { cn } from '@/lib/utils'

const palette = [
  'bg-primary/10 text-primary',
  'bg-chart-3/15 text-[oklch(0.42_0.1_165)]',
  'bg-chart-4/20 text-[oklch(0.48_0.12_60)]',
  'bg-chart-2/15 text-[oklch(0.42_0.1_230)]',
  'bg-chart-5/10 text-[oklch(0.5_0.17_25)]',
]

function colorFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash + char.charCodeAt(0)) % palette.length
  return palette[hash]
}

export function EmployeeAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn('size-9', className)}>
      <AvatarFallback className={cn('text-xs font-semibold', colorFor(name))}>{initials(name)}</AvatarFallback>
    </Avatar>
  )
}

export function EmployeeCell({ name, subtitle }: { name: string; subtitle?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <EmployeeAvatar name={name} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{name}</p>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  )
}
