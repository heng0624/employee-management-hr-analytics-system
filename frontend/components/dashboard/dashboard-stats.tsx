
'use client'

import { useEffect, useState } from 'react'
import {
  CalendarCheck,
  ClipboardList,
  UserCheck,
  Users,
} from 'lucide-react'

import { StatCard } from '@/components/shared/stat-card'
import { apiRequest } from '@/lib/api'

type DashboardSummary = {
  total_employees: number
  active_employees: number
  total_departments: number
  pending_leave_requests: number
  attendance_rate: number
}

export function DashboardStats() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchDashboardSummary() {
      try {
        setLoading(true)
        setError(null)

        const data = await apiRequest<DashboardSummary>(
          '/dashboard/overview'
        )

        if (!cancelled) {
          setSummary(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load dashboard statistics.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchDashboardSummary()

    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm font-medium text-destructive">
          Unable to load dashboard statistics
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {error || 'No dashboard data available.'}
        </p>
      </div>
    )
  }

  const activePercentage =
    summary.total_employees > 0
      ? (
          (summary.active_employees / summary.total_employees) *
          100
        ).toFixed(1)
      : '0.0'

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Employees"
        value={summary.total_employees}
        icon={Users}
        hint="Total registered employees"
      />

      <StatCard
        label="Active Employees"
        value={summary.active_employees}
        icon={UserCheck}
        change={`${activePercentage}%`}
        hint="of total workforce"
        iconClassName="bg-success/10 text-success"
      />

      <StatCard
        label="Pending Leave Requests"
        value={summary.pending_leave_requests}
        icon={ClipboardList}
        hint="Awaiting approval"
        iconClassName="bg-chart-4/15 text-[oklch(0.55_0.13_65)]"
      />

      <StatCard
        label="Attendance Rate"
        value={`${Number(summary.attendance_rate).toFixed(2)}%`}
        icon={CalendarCheck}
        hint="Current attendance rate"
        iconClassName="bg-chart-2/15 text-[oklch(0.5_0.11_230)]"
      />
    </div>
  )
}
