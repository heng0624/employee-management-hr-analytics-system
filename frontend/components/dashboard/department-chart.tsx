
'use client'

import { useEffect, useState } from 'react'
import { Cell, Pie, PieChart } from 'recharts'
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

type DepartmentData = {
  department_id: number
  department_name: string
  employee_count: number
}

const colors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'oklch(0.55 0.12 300)',
  'oklch(0.45 0.08 264)',
  'oklch(0.7 0.05 260)',
]

export function DepartmentChart() {
  const [departments, setDepartments] = useState<DepartmentData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const result = await apiRequest<DepartmentData[]>('/dashboard/department')
        setDepartments(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load departments')
      } finally {
        setLoading(false)
      }
    }

    fetchDepartments()
  }, [])

  const data = departments
    .filter((department) => department.employee_count > 0)
    .map((department, index) => ({
      name: department.department_name,
      value: department.employee_count,
      fill: colors[index % colors.length],
    }))

  const total = data.reduce((sum, department) => sum + department.value, 0)

  const config: ChartConfig = Object.fromEntries(
    data.map((department) => [
      department.name,
      { label: department.name, color: department.fill },
    ])
  )

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Employees by Department</CardTitle>
        <CardDescription>Distribution of active employee headcount</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {loading ? (
          <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
            Loading department data...
          </div>
        ) : error ? (
          <div className="flex h-56 items-center justify-center text-sm text-destructive">
            {error}
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
            No active employees found.
          </div>
        ) : (
          <>
            <div className="relative">
              <ChartContainer config={config} className="mx-auto aspect-square h-56">
                <PieChart>
                  <ChartTooltip
                    content={<ChartTooltipContent hideLabel nameKey="name" />}
                  />
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {data.map((department) => (
                      <Cell key={department.name} fill={department.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold">{total}</span>
                <span className="text-xs text-muted-foreground">Employees</span>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {data.map((department) => (
                <li
                  key={department.name}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: department.fill }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-muted-foreground">
                      {department.name}
                    </span>
                  </span>
                  <span className="font-medium">{department.value}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}
