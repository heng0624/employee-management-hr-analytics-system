
'use client'

import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '@/lib/api'
import { Plus, RefreshCw, Search, Pencil, Trash2, Wallet } from 'lucide-react'

type LeaveBalance = {
  leave_balance_id: number
  employee_id: number
  leave_type_id: number
  year: number
  entitled_days: number
  used_days: number
  remaining_days: number
}

type Employee = {
  employee_id: number
  employee_name: string
  email: string
}

type LeaveType = {
  leave_type_id: number
  leave_name: string
  default_entitled_days: number
}

type CurrentUser = {
  employee_id: number
  role: string
}

export default function LeaveBalancesPage() {
  const [balances, setBalances] = useState<LeaveBalance[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [yearFilter, setYearFilter] = useState(String(new Date().getFullYear()))
  const [employeeFilter, setEmployeeFilter] = useState('all')
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('all')

  const [showForm, setShowForm] = useState(false)
  const [editingBalance, setEditingBalance] = useState<LeaveBalance | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    employee_id: '',
    leave_type_id: '',
    year: String(new Date().getFullYear()),
    entitled_days: '',
    used_days: '0',
  })

  useEffect(() => {
    const storedUser = localStorage.getItem('user')

    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser))
      } catch {
        setCurrentUser(null)
      }
    }
  }, [])

  useEffect(() => {
    if (!currentUser) return

    if (!['Admin', 'HR Manager'].includes(currentUser.role)) {
      setError('You do not have permission to view leave balances.')
      setLoading(false)
      return
    }

    loadData()
  }, [currentUser])

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [balanceData, employeeData, leaveTypeData] = await Promise.all([
        apiRequest<LeaveBalance[]>('/leave-balances/'),
        apiRequest<Employee[]>('/employees/'),
        apiRequest<LeaveType[]>('/leave-types/'),
      ])

      setBalances(balanceData)
      setEmployees(employeeData)
      setLeaveTypes(leaveTypeData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leave balances.')
    } finally {
      setLoading(false)
    }
  }

  function openCreateForm() {
    setEditingBalance(null)
    setForm({
      employee_id: '',
      leave_type_id: '',
      year: String(new Date().getFullYear()),
      entitled_days: '',
      used_days: '0',
    })
    setShowForm(true)
  }

  function openEditForm(balance: LeaveBalance) {
    setEditingBalance(balance)
    setForm({
      employee_id: String(balance.employee_id),
      leave_type_id: String(balance.leave_type_id),
      year: String(balance.year),
      entitled_days: String(balance.entitled_days),
      used_days: String(balance.used_days),
    })
    setShowForm(true)
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingBalance) {
        await apiRequest(`/leave-balances/${editingBalance.leave_balance_id}`, {
          method: 'PUT',
          body: JSON.stringify({
            entitled_days: Number(form.entitled_days),
          }),
        })
      } else {
        await apiRequest('/leave-balances/', {
          method: 'POST',
          body: JSON.stringify({
            employee_id: Number(form.employee_id),
            leave_type_id: Number(form.leave_type_id),
            year: Number(form.year),
            entitled_days: Number(form.entitled_days),
            used_days: Number(form.used_days),
          }),
        })
      }

      setShowForm(false)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save leave balance.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(balance: LeaveBalance) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this leave balance?'
    )

    if (!confirmed) return

    try {
      await apiRequest(`/leave-balances/${balance.leave_balance_id}`, {
        method: 'DELETE',
      })
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete leave balance.')
    }
  }

  const filteredBalances = useMemo(() => {
    return balances.filter((balance) => {
      const employee = employees.find(
        (item) => item.employee_id === balance.employee_id
      )
      const leaveType = leaveTypes.find(
        (item) => item.leave_type_id === balance.leave_type_id
      )

      const matchesSearch =
        employee?.employee_name.toLowerCase().includes(search.toLowerCase()) ||
        employee?.email.toLowerCase().includes(search.toLowerCase()) ||
        leaveType?.leave_name.toLowerCase().includes(search.toLowerCase())

      return (
        matchesSearch &&
        (yearFilter === 'all' || String(balance.year) === yearFilter) &&
        (employeeFilter === 'all' ||
          String(balance.employee_id) === employeeFilter) &&
        (leaveTypeFilter === 'all' ||
          String(balance.leave_type_id) === leaveTypeFilter)
      )
    })
  }, [balances, employees, leaveTypes, search, yearFilter, employeeFilter, leaveTypeFilter])

  const totals = useMemo(() => ({
    entitled: filteredBalances.reduce((sum, item) => sum + Number(item.entitled_days), 0),
    used: filteredBalances.reduce((sum, item) => sum + Number(item.used_days), 0),
    remaining: filteredBalances.reduce((sum, item) => sum + Number(item.remaining_days), 0),
  }), [filteredBalances])

  if (loading && !balances.length) {
    return <div className="p-8 text-sm text-muted-foreground">Loading leave balances...</div>
  }

  if (!currentUser) {
    return <div className="p-8 text-sm text-muted-foreground">Loading user information...</div>
  }

  if (!['Admin', 'HR Manager'].includes(currentUser.role)) {
    return <div className="p-8 text-red-600">You do not have permission to view this page.</div>
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Leave Balance Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage employee leave entitlements and balances.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-muted"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90"
          >
            <Plus size={16} /> Add Balance
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Entitled" value={totals.entitled} />
        <StatCard title="Total Used" value={totals.used} />
        <StatCard title="Total Remaining" value={totals.remaining} />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee or leave type..."
            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Years</option>
          {[...new Set(balances.map((item) => item.year))]
            .sort((a, b) => b - a)
            .map((year) => <option key={year} value={year}>{year}</option>)}
        </select>

        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Employees</option>
          {employees.map((employee) => (
            <option key={employee.employee_id} value={employee.employee_id}>
              {employee.employee_name}
            </option>
          ))}
        </select>

        <select
          value={leaveTypeFilter}
          onChange={(e) => setLeaveTypeFilter(e.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Leave Types</option>
          {leaveTypes.map((type) => (
            <option key={type.leave_type_id} value={type.leave_type_id}>
              {type.leave_name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4">
          <h2 className="font-semibold">Employee Leave Balances</h2>
          <p className="text-sm text-muted-foreground">
            {filteredBalances.length} record(s) found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Leave Type</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Entitled</th>
                <th className="px-4 py-3">Used</th>
                <th className="px-4 py-3">Remaining</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredBalances.map((balance) => {
                const employee = employees.find(
                  (item) => item.employee_id === balance.employee_id
                )
                const leaveType = leaveTypes.find(
                  (item) => item.leave_type_id === balance.leave_type_id
                )

                return (
                  <tr key={balance.leave_balance_id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{employee?.employee_name ?? `Employee #${balance.employee_id}`}</div>
                      <div className="text-xs text-muted-foreground">{employee?.email}</div>
                    </td>
                    <td className="px-4 py-3">{leaveType?.leave_name ?? `Type #${balance.leave_type_id}`}</td>
                    <td className="px-4 py-3">{balance.year}</td>
                    <td className="px-4 py-3">{Number(balance.entitled_days)}</td>
                    <td className="px-4 py-3">{Number(balance.used_days)}</td>
                    <td className="px-4 py-3 font-semibold">{Number(balance.remaining_days)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditForm(balance)}
                          title="Edit entitlement"
                          className="rounded-md border p-2 hover:bg-muted"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(balance)}
                          title="Delete balance"
                          className="rounded-md border p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filteredBalances.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    No leave balance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-background p-6 shadow-xl">
            <h2 className="text-lg font-semibold">
              {editingBalance ? 'Update Leave Entitlement' : 'Create Leave Balance'}
            </h2>
            <p className="mb-5 mt-1 text-sm text-muted-foreground">
              {editingBalance
                ? 'Update the employee leave entitlement.'
                : 'Assign a leave balance to an employee.'}
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              {!editingBalance && (
                <>
                  <FormField label="Employee">
                    <select
                      required
                      value={form.employee_id}
                      onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                      className="w-full rounded-lg border bg-background px-3 py-2"
                    >
                      <option value="">Select employee</option>
                      {employees.map((employee) => (
                        <option key={employee.employee_id} value={employee.employee_id}>
                          {employee.employee_name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Leave Type">
                    <select
                      required
                      value={form.leave_type_id}
                      onChange={(e) => {
                        const selected = leaveTypes.find(
                          (item) => String(item.leave_type_id) === e.target.value
                        )
                        setForm({
                          ...form,
                          leave_type_id: e.target.value,
                          entitled_days: selected
                            ? String(selected.default_entitled_days)
                            : form.entitled_days,
                        })
                      }}
                      className="w-full rounded-lg border bg-background px-3 py-2"
                    >
                      <option value="">Select leave type</option>
                      {leaveTypes.map((type) => (
                        <option key={type.leave_type_id} value={type.leave_type_id}>
                          {type.leave_name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Year">
                    <input
                      required
                      type="number"
                      min="2000"
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      className="w-full rounded-lg border bg-background px-3 py-2"
                    />
                  </FormField>

                  <FormField label="Used Days">
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.5"
                      value={form.used_days}
                      onChange={(e) => setForm({ ...form, used_days: e.target.value })}
                      className="w-full rounded-lg border bg-background px-3 py-2"
                    />
                  </FormField>
                </>
              )}

              <FormField label="Entitled Days">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.5"
                  value={form.entitled_days}
                  onChange={(e) => setForm({ ...form, entitled_days: e.target.value })}
                  className="w-full rounded-lg border bg-background px-3 py-2"
                />
              </FormField>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <Wallet size={18} className="text-muted-foreground" />
      </div>
      <p className="mt-3 text-2xl font-bold">{Number(value.toFixed(2))}</p>
      <p className="text-xs text-muted-foreground">Days</p>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  )
}
