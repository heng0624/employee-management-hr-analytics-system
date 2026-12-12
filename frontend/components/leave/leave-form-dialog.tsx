
'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { apiRequest } from '@/lib/api'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/employees/employee-form-dialog'
import { FilterSelect } from '@/components/shared/filter-select'

interface LeaveType {
  leave_type_id: number
  leave_name: string
  description: string | null
  default_entitled_days: number
}

interface CurrentUser {
  employee_id: number
  employee_name: string
  email: string
  role: string
}

interface LeaveFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: () => void
}

function getToday(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function calculateLeaveDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate || endDate < startDate) return 0

  const start = new Date(`${startDate}T00:00:00`)
  const end = new Date(`${endDate}T00:00:00`)

  return Math.round((end.getTime() - start.getTime()) / 86400000) + 1
}

export function LeaveFormDialog({
  open,
  onOpenChange,
  onSaved,
}: LeaveFormDialogProps) {
  function handleDone() {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <LeaveForm
            onDone={handleDone}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function LeaveForm({
  onDone,
  onSaved,
}: {
  onDone: () => void
  onSaved?: () => void
}) {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [leaveTypeId, setLeaveTypeId] = useState('')
  const [startDate, setStartDate] = useState(getToday())
  const [endDate, setEndDate] = useState(getToday())
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [employeeId, setEmployeeId] = useState<number | null>(null)

  useEffect(() => {
    async function loadFormData() {
      setLoading(true)

      try {
        // Get the logged-in employee's ID.
        const storedUser = localStorage.getItem('user')

        if (!storedUser) {
          throw new Error('Unable to identify the logged-in employee. Please log in again.')
        }

        const user: CurrentUser = JSON.parse(storedUser)

        if (!user.employee_id) {
          throw new Error('Employee information is missing. Please log in again.')
        }

        setEmployeeId(user.employee_id)

        // Retrieve leave types from FastAPI.
        const data = await apiRequest<LeaveType[]>('/leave-types/')

        setLeaveTypes(data)

        if (data.length > 0) {
          setLeaveTypeId(String(data[0].leave_type_id))
        } else {
          toast.error('No leave types are available.')
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to load leave application data.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadFormData()
  }, [])

  const validRange = endDate >= startDate
  const sameYear =
    !startDate ||
    !endDate ||
    new Date(`${startDate}T00:00:00`).getFullYear() ===
      new Date(`${endDate}T00:00:00`).getFullYear()

  const totalDays = calculateLeaveDays(startDate, endDate)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!employeeId) {
      toast.error('Employee information is unavailable. Please log in again.')
      return
    }

    if (!leaveTypeId) {
      toast.error('Please select a leave type.')
      return
    }

    if (!validRange) {
      toast.error('End date must be on or after the start date.')
      return
    }

    if (!sameYear) {
      toast.error('A leave request cannot span across different calendar years.')
      return
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason for the leave.')
      return
    }

    setSubmitting(true)

    try {
      await apiRequest('/leave-requests/', {
        method: 'POST',
        body: JSON.stringify({
          employee_id: employeeId,
          leave_type_id: Number(leaveTypeId),
          start_date: startDate,
          end_date: endDate,
          total_days: totalDays,
          reason: reason.trim(),
        }),
      })

      toast.success('Leave application submitted for approval.')

      window.dispatchEvent(new Event("leave-updated"))
      onSaved?.()
      onDone()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to submit leave application.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle>New leave application</DialogTitle>
        <DialogDescription>
          Submit a request. It will be sent to HR for approval.
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Leave type" id="leave-type">
            <FilterSelect
              id="leave-type"
              label="Leave type"
              value={leaveTypeId}
              onChange={setLeaveTypeId}
              options={leaveTypes.map((item) => ({
                label: item.leave_name,
                value: String(item.leave_type_id),
              }))}
            />
          </Field>
        </div>

        <Field label="Start date" id="leave-start">
          <Input
            id="leave-start"
            type="date"
            value={startDate}
            onChange={(event) => {
              const value = event.target.value
              setStartDate(value)

              if (value > endDate) {
                setEndDate(value)
              }
            }}
            required
          />
        </Field>

        <Field label="End date" id="leave-end">
          <Input
            id="leave-end"
            type="date"
            value={endDate}
            min={startDate}
            onChange={(event) => setEndDate(event.target.value)}
            aria-invalid={!validRange}
            required
          />
        </Field>

        <p
          className="text-sm text-muted-foreground sm:col-span-2"
          aria-live="polite"
        >
          {!validRange
            ? 'End date must be on or after the start date.'
            : !sameYear
              ? 'A leave request cannot span across different calendar years.'
              : `Duration: ${totalDays} day(s)`}
        </p>

        <div className="sm:col-span-2">
          <Field label="Reason" id="leave-reason">
            <Textarea
              id="leave-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Briefly describe the reason for your leave"
              rows={3}
              required
            />
          </Field>
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onDone}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={
            loading ||
            submitting ||
            !employeeId ||
            leaveTypes.length === 0 ||
            !validRange ||
            !sameYear
          }
        >
          {loading
            ? 'Loading...'
            : submitting
              ? 'Submitting...'
              : 'Submit application'}
        </Button>
      </DialogFooter>
    </form>
  )
}
