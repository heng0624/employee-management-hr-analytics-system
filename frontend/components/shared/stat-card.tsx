import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  change?: string
  trend?: 'up' | 'down'
  hint?: string
  iconClassName?: string
}

export function StatCard({ label, value, icon: Icon, change, trend = 'up', hint, iconClassName }: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : TrendingDown
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-3xl font-semibold tracking-tight text-foreground">{value}</p>
          {change && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-medium',
                  trend === 'up' ? 'text-success' : 'text-destructive',
                )}
              >
                <TrendIcon className="size-3.5" aria-hidden="true" />
                {change}
              </span>
              {hint}
            </p>
          )}
        </div>
        <div className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary', iconClassName)}>
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  )
}
