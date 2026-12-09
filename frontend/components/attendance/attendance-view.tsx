
"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  CalendarCheck,
  Clock,
  Search,
  UserX,
  Plane,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { EmployeeCell } from "@/components/shared/employee-cell"
import { FilterSelect, toOptions } from "@/components/shared/filter-select"
import {
  EmptyRow,
  PageHeading,
  PageSection,
} from "@/components/shared/page-toolbar"
import { StatCard } from "@/components/shared/stat-card"
import { StatusBadge } from "@/components/shared/status-badge"

import { AttendanceFormDialog } from "./attendance-form-dialog"
import { apiRequest } from "@/lib/api"
import { ATTENDANCE_STATUSES, formatDate, TODAY } from "@/lib/hr-data"

const ALL = "all"

type Attendance = {
  attendance_id: number
  employee_id: number
  attendance_date: string
  check_in: string | null
  check_out: string | null
  status: "Present" | "Absent" | "Late" | "On Leave"
}

type Employee = {
  employee_id: number
  employee_name: string
  email: string
  department_id: number
}

type Department = {
  department_id: number
  department_name: string
}

function hoursWorked(checkIn: string | null, checkOut: string | null) {
  if (!checkIn || !checkOut) return "—"

  const [ih, im] = checkIn.split(":").map(Number)
  const [oh, om] = checkOut.split(":").map(Number)

  const minutes = oh * 60 + om - (ih * 60 + im)

  if (minutes < 0) return "—"

  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`
}

function to12h(value: string | null) {
  if (!value) return "—"

  const [h, m] = value.split(":").map(Number)

  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

export function AttendanceView() {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])

  const [date, setDate] = useState("")
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState(ALL)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAttendance, setEditingAttendance] =
    useState<Attendance | null>(null)

  const [refreshKey, setRefreshKey] = useState(0)

  // Load attendance, employees and departments
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError("")

      const [attendanceData, employeeData, departmentData] =
        await Promise.all([
          apiRequest<Attendance[]>("/attendance/"),
          apiRequest<Employee[]>("/employees/"),
          apiRequest<Department[]>("/departments/"),
        ])

      setAttendance(attendanceData)
      setEmployees(employeeData)
      setDepartments(departmentData)

      // Select the latest attendance date initially
      setDate(
        (currentDate) =>
          currentDate || attendanceData[0]?.attendance_date || TODAY
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load attendance data."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData, refreshKey])

  // Employee and department lookup
  const employeeMap = useMemo(
    () =>
      new Map(
        employees.map((employee) => [
          employee.employee_id,
          employee,
        ])
      ),
    [employees]
  )

  const departmentMap = useMemo(
    () =>
      new Map(
        departments.map((department) => [
          department.department_id,
          department.department_name,
        ])
      ),
    [departments]
  )

  // Filter records by selected date
  const forDate = useMemo(
    () =>
      attendance.filter(
        (record) => record.attendance_date === date
      ),
    [attendance, date]
  )

  // Search and status filtering
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()

    return forDate
      .map((record) => ({
        record,
        employee: employeeMap.get(record.employee_id),
      }))
      .filter(({ record, employee }) => {
        if (!employee) return false

        const matchesQuery =
          !q ||
          employee.employee_name.toLowerCase().includes(q) ||
          String(employee.employee_id).includes(q)

        return (
          matchesQuery &&
          (status === ALL || record.status === status)
        )
      })
  }, [forDate, employeeMap, query, status])

  const count = (value: string) =>
    forDate.filter((record) => record.status === value).length

  // Open create form
  function handleAdd() {
    setEditingAttendance(null)
    setDialogOpen(true)
  }

  // Open edit form
  function handleEdit(record: Attendance) {
    setEditingAttendance(record)
    setDialogOpen(true)
  }

  // Delete attendance record
  async function handleDelete(attendanceId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?"
    )

    if (!confirmed) return

    try {
      await apiRequest(`/attendance/${attendanceId}`, {
        method: "DELETE",
      })

      toast.success("Attendance record deleted successfully.")

      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to delete attendance record."
      )
    }
  }

  if (loading) {
    return (
      <PageSection>
        <PageHeading
          title="Attendance Records"
          description="Loading attendance records..."
        />
        <Card className="p-6 text-sm text-muted-foreground">
          Please wait while attendance data is being loaded.
        </Card>
      </PageSection>
    )
  }

  if (error) {
    return (
      <PageSection>
        <PageHeading
          title="Attendance Records"
          description="Unable to load attendance records."
        />
        <Card className="p-6">
          <p className="text-sm text-destructive">{error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setRefreshKey((previous) => previous + 1)}
          >
            Try again
          </Button>
        </Card>
      </PageSection>
    )
  }

  return (
    <PageSection>
      {/* Page heading and Add button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PageHeading
          title="Attendance Records"
          description={`Showing records for ${date ? formatDate(date) : "—"}`}
        />

        <Button onClick={handleAdd}>
          <Plus className="mr-2 size-4" />
          Add Attendance
        </Button>
      </div>

      {/* Attendance summary */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Present"
          value={count("Present")}
          icon={CalendarCheck}
          iconClassName="bg-success/10 text-success"
        />

        <StatCard
          label="Late"
          value={count("Late")}
          icon={Clock}
          iconClassName="bg-warning/15 text-[oklch(0.55_0.13_65)]"
        />

        <StatCard
          label="Absent"
          value={count("Absent")}
          icon={UserX}
          iconClassName="bg-destructive/10 text-destructive"
        />

        <StatCard
          label="On Leave"
          value={count("On Leave")}
          icon={Plane}
        />
      </div>

      {/* Attendance table */}
      <Card className="gap-0 py-0 shadow-sm">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label
              htmlFor="attendance-search"
              className="text-xs text-muted-foreground"
            >
              Employee
            </Label>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />

              <Input
                id="attendance-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or ID"
                className="h-9 bg-card pl-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:flex">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="attendance-date"
                className="text-xs text-muted-foreground"
              >
                Date
              </Label>

              <Input
                id="attendance-date"
                type="date"
                value={date}
                onChange={(event) => {
                  if (event.target.value) {
                    setDate(event.target.value)
                  }
                }}
                className="h-9 bg-card md:w-44"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="attendance-status"
                className="text-xs text-muted-foreground"
              >
                Status
              </Label>

              <FilterSelect
                id="attendance-status"
                label="Filter by attendance status"
                value={status}
                onChange={setStatus}
                className="md:w-40"
                options={[
                  { label: "All statuses", value: ALL },
                  ...toOptions(ATTENDANCE_STATUSES),
                ]}
              />
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="pl-4">Employee</TableHead>
              <TableHead className="hidden md:table-cell">
                Department
              </TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead className="hidden sm:table-cell">
                Hours
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.length === 0 ? (
              <EmptyRow
                colSpan={7}
                message={
                  forDate.length === 0
                    ? "No attendance recorded for this date."
                    : "No records match your filters."
                }
              />
            ) : (
              rows.map(({ record, employee }) => (
                <TableRow key={record.attendance_id}>
                  <TableCell className="pl-4">
                    <EmployeeCell
                      name={employee!.employee_name}
                      subtitle={String(employee!.employee_id)}
                    />
                  </TableCell>

                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {departmentMap.get(employee!.department_id) ?? "—"}
                  </TableCell>

                  <TableCell className="tabular-nums">
                    {to12h(record.check_in)}
                  </TableCell>

                  <TableCell className="tabular-nums">
                    {record.check_in && !record.check_out
                      ? (
                        <span className="text-muted-foreground">
                          In office
                        </span>
                      )
                      : to12h(record.check_out)}
                  </TableCell>

                  <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                    {hoursWorked(record.check_in, record.check_out)}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={record.status} />
                  </TableCell>

                  <TableCell className="pr-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        title="Edit attendance"
                        onClick={() => handleEdit(record)}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      <Button
                        variant="outline"
                        size="icon"
                        title="Delete attendance"
                        onClick={() =>
                          handleDelete(record.attendance_id)
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="border-t px-4 py-3 text-xs text-muted-foreground">
          Showing {rows.length} of {forDate.length} records
        </div>
      </Card>

      {/* Add/Edit attendance dialog */}
      <AttendanceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        attendance={editingAttendance}
        employees={employees}
        initialDate={date}
        onSaved={() => setRefreshKey((previous) => previous + 1)}
      />
    </PageSection>
  )
}
