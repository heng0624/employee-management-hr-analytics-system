
"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import { FilterSelect } from "@/components/shared/filter-select"
import { Field } from "@/components/employees/employee-form-dialog"
import { apiRequest } from "@/lib/api"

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
}

type AttendanceDraft = {
  employee_id: string
  attendance_date: string
  check_in: string
  check_out: string
  status: Attendance["status"]
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  attendance?: Attendance | null
  employees: Employee[]
  initialDate: string
  onSaved: () => void
}

function toInputTime(value: string | null) {
  return value ? value.slice(0, 5) : ""
}

function emptyDraft(date: string, employeeId = ""): AttendanceDraft {
  return {
    employee_id: employeeId,
    attendance_date: date,
    check_in: "",
    check_out: "",
    status: "Present",
  }
}

export function AttendanceFormDialog({
  open,
  onOpenChange,
  attendance,
  employees,
  initialDate,
  onSaved,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        {open && (
          <AttendanceForm
            key={attendance?.attendance_id ?? "new"}
            attendance={attendance}
            employees={employees}
            initialDate={initialDate}
            onDone={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function AttendanceForm({
  attendance,
  employees,
  initialDate,
  onDone,
  onSaved,
}: {
  attendance?: Attendance | null
  employees: Employee[]
  initialDate: string
  onDone: () => void
  onSaved: () => void
}) {
  const [saving, setSaving] = useState(false)

  const [draft, setDraft] = useState<AttendanceDraft>(() =>
    attendance
      ? {
          employee_id: String(attendance.employee_id),
          attendance_date: attendance.attendance_date,
          check_in: toInputTime(attendance.check_in),
          check_out: toInputTime(attendance.check_out),
          status: attendance.status,
        }
      : emptyDraft(
          initialDate,
          employees.length > 0 ? String(employees[0].employee_id) : ""
        )
  )

  const isEdit = Boolean(attendance)

  useEffect(() => {
    if (!attendance && employees.length > 0) {
      setDraft((prev) => ({
        ...prev,
        employee_id: prev.employee_id || String(employees[0].employee_id),
      }))
    }
  }, [attendance, employees])

  function update<K extends keyof AttendanceDraft>(
    key: K,
    value: AttendanceDraft[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!draft.employee_id || !draft.attendance_date) {
      toast.error("Please select an employee and attendance date.")
      return
    }

    if (
      (draft.status === "Present" || draft.status === "Late") &&
      !draft.check_in
    ) {
      toast.error("Check-in time is required for Present or Late attendance.")
      return
    }

    if (
      (draft.status === "Absent" || draft.status === "On Leave") &&
      (draft.check_in || draft.check_out)
    ) {
      toast.error("Check-in and check-out must be empty for Absent or On Leave.")
      return
    }

    if (
      draft.check_in &&
      draft.check_out &&
      draft.check_out <= draft.check_in
    ) {
      toast.error("Check-out time must be later than check-in time.")
      return
    }

    setSaving(true)

    try {
      const payload = {
        employee_id: Number(draft.employee_id),
        attendance_date: draft.attendance_date,
        check_in: draft.check_in || null,
        check_out: draft.check_out || null,
        status: draft.status,
      }

      if (attendance) {
        await apiRequest<Attendance>(
          `/attendance/${attendance.attendance_id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        )

        toast.success("Attendance record updated successfully.")
      } else {
        await apiRequest<Attendance>("/attendance/", {
          method: "POST",
          body: JSON.stringify(payload),
        })

        toast.success("Attendance record created successfully.")
      }

      onSaved()
      onDone()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save attendance record."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Edit attendance" : "Add attendance"}
        </DialogTitle>

        <DialogDescription>
          {isEdit
            ? `Update attendance record #${attendance?.attendance_id}.`
            : "Create a new employee attendance record."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Employee *" id="attendance-employee">
            <FilterSelect
              id="attendance-employee"
              label="Select employee"
              value={draft.employee_id}
              onChange={(value) => update("employee_id", value)}
              options={employees.map((employee) => ({
                label: employee.employee_name,
                value: String(employee.employee_id),
              }))}
            />
          </Field>
        </div>

        <Field label="Attendance date *" id="attendance-date-form">
          <Input
            id="attendance-date-form"
            type="date"
            value={draft.attendance_date}
            onChange={(e) => update("attendance_date", e.target.value)}
            required
          />
        </Field>

        <Field label="Status *" id="attendance-status-form">
          <FilterSelect
            id="attendance-status-form"
            label="Select status"
            value={draft.status}
            onChange={(value) =>
              update("status", value as Attendance["status"])
            }
            options={[
              { label: "Present", value: "Present" },
              { label: "Late", value: "Late" },
              { label: "Absent", value: "Absent" },
              { label: "On Leave", value: "On Leave" },
            ]}
          />
        </Field>

        <Field label="Check-in time" id="attendance-check-in">
          <Input
            id="attendance-check-in"
            type="time"
            value={draft.check_in}
            onChange={(e) => update("check_in", e.target.value)}
            disabled={draft.status === "Absent" || draft.status === "On Leave"}
          />
        </Field>

        <Field label="Check-out time" id="attendance-check-out">
          <Input
            id="attendance-check-out"
            type="time"
            value={draft.check_out}
            onChange={(e) => update("check_out", e.target.value)}
            disabled={draft.status === "Absent" || draft.status === "On Leave"}
          />
        </Field>
      </div>

      <p className="text-xs text-muted-foreground">
        Present and Late records require a check-in time. Absent and On Leave
        records cannot contain check-in or check-out times.
      </p>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={saving || employees.length === 0}
        >
          {saving
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Add attendance"}
        </Button>
      </DialogFooter>
    </form>
  )
}
