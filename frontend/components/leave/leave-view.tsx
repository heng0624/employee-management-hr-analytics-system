
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import { apiRequest } from '@/lib/api'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { EmployeeCell } from '@/components/shared/employee-cell'
import { EmptyRow, PageHeading, PageSection } from '@/components/shared/page-toolbar'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'

import { LeaveFormDialog } from './leave-form-dialog'

const ALL = 'all'

const LEAVE_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
] as const

type LeaveStatus = (typeof LEAVE_STATUSES)[number]

interface LeaveRequest {
  leave_id: number
  employee_id: number
  leave_type_id: number
  approved_by: number | null
  start_date: string
  end_date: string
  total_days: number | string
  reason: string | null
  status: LeaveStatus
  rejection_reason: string | null
  approved_at: string | null
  created_at: string | null
}

interface Employee {
  employee_id: number
  employee_name: string
  email: string
  role: string
  department_id?: number
}

interface LeaveType {
  leave_type_id: number
  leave_name: string
}

interface CurrentUser {
  employee_id: number
  employee_name: string
  email: string
  role: string
}

interface LeaveRow {
  leave: LeaveRequest
  employeeName: string
  leaveTypeName: string
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '-'

  const date = new Date(`${dateString.slice(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) return dateString

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function LeaveView() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)

  const [tab, setTab] = useState<string>(ALL)
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const canApprove =
    currentUser?.role === 'Admin' ||
    currentUser?.role === 'HR Manager'

  const canViewEmployees = canApprove

  const loadData = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem('user')

      if (!storedUser) {
        throw new Error('User information not found. Please log in again.')
      }

      const user: CurrentUser = JSON.parse(storedUser)

      setCurrentUser(user)

      const [leaveData, leaveTypeData] = await Promise.all([
        apiRequest<LeaveRequest[]>('/leave-requests/'),
        apiRequest<LeaveType[]>('/leave-types/'),
      ])

      setLeaves(leaveData)
      setLeaveTypes(leaveTypeData)

      // Employee accounts cannot access GET /employees/.
      // Only Admin and HR Manager can retrieve the employee list.
      if (
        user.role === 'Admin' ||
        user.role === 'HR Manager'
      ) {
        const employeeData = await apiRequest<Employee[]>('/employees/')
        setEmployees(employeeData)
      } else {
        setEmployees([
          {
            employee_id: user.employee_id,
            employee_name: user.employee_name,
            email: user.email,
            role: user.role,
          },
        ])
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to load leave applications.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const rows = useMemo<LeaveRow[]>(() => {
    const employeeMap = new Map(
      employees.map((employee) => [
        employee.employee_id,
        employee.employee_name,
      ])
    )

    const leaveTypeMap = new Map(
      leaveTypes.map((type) => [
        type.leave_type_id,
        type.leave_name,
      ])
    )

    const q = query.trim().toLowerCase()

    return leaves
      .map((leave) => ({
        leave,
        employeeName:
          employeeMap.get(leave.employee_id) ?? 'Unknown employee',
        leaveTypeName:
          leaveTypeMap.get(leave.leave_type_id) ?? 'Unknown leave type',
      }))
      .filter(({ leave, employeeName, leaveTypeName }) => {
        const matchesQuery =
          !q ||
          employeeName.toLowerCase().includes(q) ||
          leaveTypeName.toLowerCase().includes(q)

        const matchesTab =
          tab === ALL || leave.status === tab

        return matchesQuery && matchesTab
      })
  }, [leaves, employees, leaveTypes, query, tab])

  function count(status: LeaveStatus): number {
    return leaves.filter((leave) => leave.status === status).length
  }

  async function decide(
    leaveId: number,
    employeeName: string,
    status: 'Approved' | 'Rejected'
  ) {
    if (!currentUser) {
      toast.error('Unable to identify the logged-in user.')
      return
    }

    let rejectionReason: string | undefined

    if (status === 'Rejected') {
      const answer = window.prompt(
        'Please enter a reason for rejecting this leave request:'
      )

      if (answer === null) return

      rejectionReason = answer.trim()

      if (!rejectionReason) {
        toast.error('Please provide a rejection reason.')
        return
      }
    }

    setActionLoading(leaveId)

    try {
      await apiRequest(`/leave-requests/${leaveId}/decision`, {
        method: 'PUT',
        body: JSON.stringify({
          approved_by: currentUser.employee_id,
          status,
          rejection_reason: rejectionReason ?? null,
        }),
      })

      toast.success(
        `Leave for ${employeeName} ${status.toLowerCase()}.`
      )

      await loadData()
      window.dispatchEvent(new Event("leave-updated"))
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update leave request.'
      )
    } finally {
      setActionLoading(null)
    }
  }

  async function cancelLeave(leaveId: number) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this leave application?'
    )

    if (!confirmed) return

    setActionLoading(leaveId)

    try {
      await apiRequest(`/leave-requests/${leaveId}`, {
        method: 'DELETE',
      })

      toast.success('Leave application cancelled successfully.')

      await loadData()
      window.dispatchEvent(new Event("leave-updated"))
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to cancel leave application.'
      )
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <PageSection>
      <PageHeading
        title="Leave Management"
        description="Track requests and manage approvals across the organisation"
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus data-icon="inline-start" />
            Apply for Leave
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending review"
          value={count('Pending')}
          icon={Clock}
          iconClassName="bg-warning/15 text-[oklch(0.55_0.13_65)]"
        />

        <StatCard
          label="Approved"
          value={count('Approved')}
          icon={CheckCircle2}
          iconClassName="bg-success/10 text-success"
        />

        <StatCard
          label="Rejected"
          value={count('Rejected')}
          icon={XCircle}
          iconClassName="bg-destructive/10 text-destructive"
        />
      </div>

      {!canApprove && currentUser && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm"
        >
          <ShieldAlert
            className="mt-0.5 size-4 shrink-0 text-[oklch(0.5_0.12_60)]"
            aria-hidden="true"
          />

          <p>
            You&apos;re viewing your own leave applications.
            Only Admin and HR Manager accounts can approve or reject
            leave requests.
          </p>
        </div>
      )}

      <Card className="gap-0 py-0 shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={tab}
            onValueChange={(value) => setTab(String(value))}
          >
            <TabsList>
              <TabsTrigger value={ALL}>All</TabsTrigger>

              {LEAVE_STATUSES.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {status}
                  <span className="ml-1 text-xs text-muted-foreground">
                    {count(status)}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />

            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search employee or leave type"
              aria-label="Search leave applications"
              className="h-9 bg-card pl-9"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="pl-4">Employee</TableHead>
              <TableHead>Leave type</TableHead>
              <TableHead>Start date</TableHead>
              <TableHead>End date</TableHead>
              <TableHead className="hidden md:table-cell">
                Days
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-muted-foreground"
                >
                  Loading leave applications...
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <EmptyRow
                colSpan={7}
                message="No leave applications found."
              />
            ) : (
              rows.map(({ leave, employeeName, leaveTypeName }) => {
                const isPending = leave.status === 'Pending'
                const canCancel =
                  isPending || leave.status === 'Approved'

                return (
                  <TableRow key={leave.leave_id}>
                    <TableCell className="pl-4">
                      <EmployeeCell
                        name={employeeName}
                        subtitle={leave.reason ?? 'No reason provided'}
                      />
                    </TableCell>

                    <TableCell>{leaveTypeName}</TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatDate(leave.start_date)}
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatDate(leave.end_date)}
                    </TableCell>

                    <TableCell className="hidden tabular-nums md:table-cell">
                      {leave.total_days}
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={leave.status} />
                    </TableCell>

                    <TableCell className="pr-4 text-right">
                      <div className="flex justify-end gap-2">
                        {isPending && canApprove && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-success/30 text-success hover:bg-success/10 hover:text-success"
                              disabled={actionLoading === leave.leave_id}
                              onClick={() =>
                                decide(
                                  leave.leave_id,
                                  employeeName,
                                  'Approved'
                                )
                              }
                              aria-label={`Approve leave for ${employeeName}`}
                            >
                              <Check data-icon="inline-start" />
                              Approve
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              disabled={actionLoading === leave.leave_id}
                              onClick={() =>
                                decide(
                                  leave.leave_id,
                                  employeeName,
                                  'Rejected'
                                )
                              }
                              aria-label={`Reject leave for ${employeeName}`}
                            >
                              <X data-icon="inline-start" />
                              Reject
                            </Button>
                          </>
                        )}

                        {canCancel && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            disabled={actionLoading === leave.leave_id}
                            onClick={() => cancelLeave(leave.leave_id)}
                          >
                            Cancel
                          </Button>
                        )}

                        {!isPending && !canCancel && (
                          <span className="text-xs text-muted-foreground">
                            {leave.approved_at
                              ? `Updated ${formatDate(leave.approved_at)}`
                              : 'No further actions'}
                          </span>
                        )}

                        {isPending && !canApprove && !canCancel && (
                          <span className="text-xs text-muted-foreground">
                            Awaiting HR
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <LeaveFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSaved={loadData}
      />
    </PageSection>
  )
}
