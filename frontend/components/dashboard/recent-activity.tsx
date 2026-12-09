
'use client'

import { useEffect, useState } from 'react'
import {
  Building2,
  CalendarDays,
  Clock,
  PencilLine,
  Trash2,
  UserPlus,
  CheckCircle,
  XCircle,
  Activity,
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { apiRequest } from '@/lib/api'
import { cn } from '@/lib/utils'

type AuditLog = {
  audit_log_id: number
  employee_id: number | null
  action: string
  entity_name: string
  record_id: number
  details: Record<string, unknown> | null
  created_at: string
}

const iconByEntity: Record<
  string,
  { icon: typeof UserPlus; tone: string }
> = {
  Employee: {
    icon: UserPlus,
    tone: 'bg-success/10 text-success',
  },
  Attendance: {
    icon: Clock,
    tone: 'bg-warning/15 text-[oklch(0.55_0.13_65)]',
  },
  LeaveRequest: {
    icon: CalendarDays,
    tone: 'bg-primary/10 text-primary',
  },
  LeaveBalance: {
    icon: CalendarDays,
    tone: 'bg-chart-2/15 text-[oklch(0.5_0.11_230)]',
  },
  Department: {
    icon: Building2,
    tone: 'bg-muted text-muted-foreground',
  },
}

function getActionDescription(action: string, entity: string) {
  const entityName = entity.replace(/([a-z])([A-Z])/g, '$1 $2')

  switch (action.toUpperCase()) {
    case 'CREATE':
      return `created a ${entityName} record`
    case 'UPDATE':
      return `updated a ${entityName} record`
    case 'DELETE':
      return `deleted a ${entityName} record`
    case 'APPROVED':
      return `approved a ${entityName}`
    case 'REJECTED':
      return `rejected a ${entityName}`
    case 'CANCEL':
    case 'CANCELLED':
      return `cancelled a ${entityName}`
    default:
      return `${action.toLowerCase()} a ${entityName}`
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString('en-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function RecentActivity() {
  const [activities, setActivities] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchActivities() {
      try {
        const result = await apiRequest<AuditLog[]>('/audit-logs/')
        setActivities(result.slice(0, 5))
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load recent activities'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [])

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Recent Employee Activities</CardTitle>
        <CardDescription>
          Latest changes across your organisation
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Loading recent activities...
          </div>
        ) : error ? (
          <div className="py-8 text-center text-sm text-destructive">
            {error}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No recent activities found.
          </div>
        ) : (
          <ol className="flex flex-col gap-5">
            {activities.map((activity) => {
              const activityStyle =
                iconByEntity[activity.entity_name] || {
                  icon: Activity,
                  tone: 'bg-muted text-muted-foreground',
                }

              const Icon = activityStyle.icon

              return (
                <li
                  key={activity.audit_log_id}
                  className="flex items-start gap-3"
                >
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-full',
                      activityStyle.tone
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed text-foreground">
                      <span className="font-medium">
                        Employee #{activity.employee_id ?? 'System'}
                      </span>{' '}
                      <span className="text-muted-foreground">
                        {getActionDescription(
                          activity.action,
                          activity.entity_name
                        )}
                      </span>
                      {' #'}
                      <span className="font-medium">
                        {activity.record_id}
                      </span>
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatDate(activity.created_at)}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
