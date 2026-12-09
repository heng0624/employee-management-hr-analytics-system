
'use client'

import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { apiRequest } from '@/lib/api'

type LeaveData = {
  status: string
  total: number
}

const config = {
  Pending: {
    label: 'Pending',
    color: 'var(--chart-4)',
  },
  Approved: {
    label: 'Approved',
    color: 'var(--chart-1)',
  },
  Rejected: {
    label: 'Rejected',
    color: 'var(--chart-5)',
  },
  Cancelled: {
    label: 'Cancelled',
    color: 'var(--chart-3)',
  },
} satisfies ChartConfig

const statusColors: Record<string, string> = {
  Pending: 'var(--color-Pending)',
  Approved: 'var(--color-Approved)',
  Rejected: 'var(--color-Rejected)',
  Cancelled: 'var(--color-Cancelled)',
}

export function LeaveChart() {
  const [leaveData, setLeaveData] = useState<LeaveData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchLeaveData() {
      try {
        const result = await apiRequest<LeaveData[]>('/dashboard/leave')
        setLeaveData(result)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load leave statistics'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchLeaveData()
  }, [])

  const chartData = leaveData.map((item) => ({
    ...item,
    fill: statusColors[item.status] || 'var(--chart-2)',
  }))

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Leave Application Statistics</CardTitle>
        <CardDescription>
          Leave applications grouped by status
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Loading leave statistics...
          </div>
        ) : error ? (
          <div className="flex h-72 items-center justify-center text-sm text-destructive">
            {error}
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            No leave applications available.
          </div>
        ) : (
          <ChartContainer config={config} className="h-72 w-full">
            <BarChart
              data={chartData}
              margin={{ left: -20, right: 8, top: 8 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />

              <XAxis
                dataKey="status"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                allowDecimals={false}
              />

              <ChartTooltip content={<ChartTooltipContent />} />

              <Bar
                dataKey="total"
                name="Applications"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.status}
                    fill={item.fill}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
