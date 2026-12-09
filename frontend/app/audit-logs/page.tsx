
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '@/lib/api'
import { History, RefreshCw, Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react'

type AuditLog = {
  audit_log_id: number
  employee_id: number | null
  action: string
  entity_name: string | null
  record_id: number | null
  details: Record<string, unknown> | null
  created_at: string | null
}

type Employee = {
  employee_id: number
  employee_name: string
  email: string
}

const PAGE_SIZE = 20

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('all')
  const [entityFilter, setEntityFilter] = useState('all')
  const [skip, setSkip] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  const loadData = useCallback(async (currentSkip: number) => {
    setLoading(true)
    setError('')

    try {
      const [logData, employeeData] = await Promise.all([
        apiRequest<AuditLog[]>(`/audit-logs/?skip=${currentSkip}&limit=${PAGE_SIZE + 1}`),
        apiRequest<Employee[]>('/employees/'),
      ])

      setHasMore(logData.length > PAGE_SIZE)
      setLogs(logData.slice(0, PAGE_SIZE))
      setEmployees(employeeData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData(skip)
  }, [loadData, skip])

  const employeeMap = useMemo(
    () => new Map(employees.map((employee) => [employee.employee_id, employee])),
    [employees]
  )

  const entityOptions = useMemo(
    () => [...new Set(logs.map((log) => log.entity_name).filter(Boolean))] as string[],
    [logs]
  )

  const actionOptions = useMemo(
    () => [...new Set(logs.map((log) => log.action))],
    [logs]
  )

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const employee = log.employee_id
        ? employeeMap.get(log.employee_id)
        : undefined

      const searchText = [
        log.action,
        log.entity_name ?? '',
        String(log.record_id ?? ''),
        String(log.employee_id ?? ''),
        employee?.employee_name ?? '',
        employee?.email ?? '',
        JSON.stringify(log.details ?? {}),
      ].join(' ').toLowerCase()

      return (
        searchText.includes(search.toLowerCase()) &&
        (actionFilter === 'all' || log.action === actionFilter) &&
        (entityFilter === 'all' || log.entity_name === entityFilter)
      )
    })
  }, [logs, employeeMap, search, actionFilter, entityFilter])

  function formatDate(value: string | null) {
    if (!value) return '—'

    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
  }

  function actionStyle(action: string) {
    const normalized = action.toUpperCase()

    if (normalized.includes('CREATE')) return 'bg-green-100 text-green-700'
    if (normalized.includes('UPDATE')) return 'bg-blue-100 text-blue-700'
    if (normalized.includes('DELETE') || normalized.includes('DEACTIVATE')) {
      return 'bg-red-100 text-red-700'
    }
    if (normalized.includes('APPROVE')) return 'bg-purple-100 text-purple-700'
    if (normalized.includes('REJECT')) return 'bg-orange-100 text-orange-700'

    return 'bg-muted text-muted-foreground'
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Audit Log Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor and review activities performed in the HR system.
          </p>
        </div>

        <button
          onClick={() => loadData(skip)}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Records on this page</p>
          <p className="mt-2 text-2xl font-bold">{logs.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Create activities</p>
          <p className="mt-2 text-2xl font-bold">
            {logs.filter((log) => log.action.toUpperCase().includes('CREATE')).length}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Update activities</p>
          <p className="mt-2 text-2xl font-bold">
            {logs.filter((log) => log.action.toUpperCase().includes('UPDATE')).length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search action, employee, entity or record..."
            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(event) => setActionFilter(event.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Actions</option>
          {actionOptions.map((action) => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>

        <select
          value={entityFilter}
          onChange={(event) => setEntityFilter(event.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Entities</option>
          {entityOptions.map((entity) => (
            <option key={entity} value={entity}>{entity}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4">
          <h2 className="font-semibold">System Activity History</h2>
          <p className="text-sm text-muted-foreground">
            {filteredLogs.length} record(s) displayed on this page
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Record ID</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredLogs.map((log) => {
                const employee = log.employee_id
                  ? employeeMap.get(log.employee_id)
                  : undefined

                return (
                  <tr key={log.audit_log_id} className="hover:bg-muted/30">
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">
                        {employee?.employee_name ?? (
                          log.employee_id ? `Employee #${log.employee_id}` : 'System'
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {employee?.email ?? ''}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${actionStyle(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">{log.entity_name ?? '—'}</td>
                    <td className="px-4 py-3">{log.record_id ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        title="View details"
                        className="rounded-md border p-2 hover:bg-muted"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}

              {!loading && filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    No audit log records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t p-4">
          <p className="text-xs text-muted-foreground">
            Showing records {skip + 1}–{skip + logs.length}
          </p>
          <div className="flex gap-2">
            <button
              disabled={skip === 0 || loading}
              onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}
              className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              disabled={!hasMore || loading}
              onClick={() => setSkip(skip + PAGE_SIZE)}
              className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Audit Log Details</h2>
                <p className="text-sm text-muted-foreground">
                  Log #{selectedLog.audit_log_id}
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-lg border px-3 py-2 text-sm hover:bg-muted"
              >
                Close
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Detail label="Action" value={selectedLog.action} />
              <Detail label="Entity" value={selectedLog.entity_name ?? '—'} />
              <Detail label="Employee ID" value={selectedLog.employee_id ?? 'System'} />
              <Detail label="Record ID" value={selectedLog.record_id ?? '—'} />
              <Detail label="Date & Time" value={formatDate(selectedLog.created_at)} />
            </div>

            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">Activity Details</h3>
              <pre className="max-h-80 overflow-auto rounded-lg bg-muted p-4 text-xs">
                {JSON.stringify(selectedLog.details ?? {}, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  )
}
