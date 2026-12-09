
'use client'

import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { apiRequest } from '@/lib/api'

type AttendanceData = {
  month: string
  present: number
  late: number
  absent: number
  on_leave: number
}

const config = {
  present: {
    label: 'Present',
    color: 'var(--chart-1)',
  },
  late: {
    label: 'Late',
    color: 'var(--chart-4)',
  },
  absent: {
    label: 'Absent',
    color: 'var(--chart-3)',
  },
  on_leave: {
    label: 'On Leave',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig

export function AttendanceChart() {
  const [attendance, setAttendance] = useState<AttendanceData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAttendance() {
      try {
        const result = await apiRequest<AttendanceData[]>('/dashboard/attendance')
        setAttendance(result)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load attendance data'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAttendance()
  }, [])

  const chartData = attendance.map((item) => ({
    ...item,
    month: new Date(`${item.month}-01`).toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    }),
  }))

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Monthly Attendance Trends</CardTitle>
        <CardDescription>
          Monthly attendance records over the last 12 months
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            Loading attendance data...
          </div>
        ) : error ? (
          <div className="flex h-72 items-center justify-center text-sm text-destructive">
            {error}
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
            No attendance records available.
          </div>
        ) : (
          <ChartContainer config={config} className="h-72 w-full">
            <LineChart
              data={chartData}
              margin={{ left: -16, right: 8, top: 8 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />

              <XAxis
                dataKey="month"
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
              <ChartLegend content={<ChartLegendContent />} />

              <Line
                type="monotone"
                dataKey="present"
                stroke="var(--color-present)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />

              <Line
                type="monotone"
                dataKey="late"
                stroke="var(--color-late)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />

              <Line
                type="monotone"
                dataKey="absent"
                stroke="var(--color-absent)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />

              <Line
                type="monotone"
                dataKey="on_leave"
                stroke="var(--color-on_leave)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
