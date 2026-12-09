'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  generateAttendance,
  initialDepartments,
  initialEmployees,
  initialLeaves,
  TODAY,
  type AttendanceRecord,
  type Department,
  type Employee,
  type LeaveApplication,
  type LeaveStatus,
} from '@/lib/hr-data'

export type UserRole = 'HR Admin' | 'Employee'

type HRContextValue = {
  employees: Employee[]
  departments: Department[]
  leaves: LeaveApplication[]
  attendance: AttendanceRecord[]
  role: UserRole
  canApprove: boolean
  setRole: (role: UserRole) => void
  getEmployee: (id: string) => Employee | undefined
  addEmployee: (data: Omit<Employee, 'id'>) => void
  updateEmployee: (id: string, data: Omit<Employee, 'id'>) => void
  deactivateEmployee: (id: string) => void
  addLeave: (data: Omit<LeaveApplication, 'id' | 'status' | 'appliedOn'>) => void
  setLeaveStatus: (id: string, status: LeaveStatus) => void
  addDepartment: (data: Omit<Department, 'id'>) => void
  updateDepartment: (id: string, data: Omit<Department, 'id'>) => void
}

const HRContext = createContext<HRContextValue | null>(null)

export function HRProvider({ children }: { children: React.ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [departments, setDepartments] = useState<Department[]>(initialDepartments)
  const [leaves, setLeaves] = useState<LeaveApplication[]>(initialLeaves)
  const [attendance] = useState<AttendanceRecord[]>(() => generateAttendance(initialEmployees))
  const [role, setRole] = useState<UserRole>('HR Admin')

  const getEmployee = useCallback((id: string) => employees.find((e) => e.id === id), [employees])

  const addEmployee = useCallback((data: Omit<Employee, 'id'>) => {
    setEmployees((prev) => {
      const nextNumber = Math.max(...prev.map((e) => Number(e.id.split('-')[1]))) + 1
      return [{ ...data, id: `EMP-${nextNumber}` }, ...prev]
    })
  }, [])

  const updateEmployee = useCallback((id: string, data: Omit<Employee, 'id'>) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...data, id } : e)))
  }, [])

  const deactivateEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'Inactive' } : e)))
  }, [])

  const addLeave = useCallback((data: Omit<LeaveApplication, 'id' | 'status' | 'appliedOn'>) => {
    setLeaves((prev) => {
      const nextNumber = Math.max(...prev.map((l) => Number(l.id.split('-')[1]))) + 1
      return [{ ...data, id: `LV-${nextNumber}`, status: 'Pending', appliedOn: TODAY }, ...prev]
    })
  }, [])

  const setLeaveStatus = useCallback((id: string, status: LeaveStatus) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
  }, [])

  const addDepartment = useCallback((data: Omit<Department, 'id'>) => {
    setDepartments((prev) => [...prev, { ...data, id: `D${String(prev.length + 1).padStart(2, '0')}` }])
  }, [])

  const updateDepartment = useCallback(
    (id: string, data: Omit<Department, 'id'>) => {
      const previousName = departments.find((d) => d.id === id)?.name
      setDepartments((prev) => prev.map((d) => (d.id === id ? { ...data, id } : d)))
      if (previousName && previousName !== data.name) {
        setEmployees((prev) =>
          prev.map((e) => (e.department === previousName ? { ...e, department: data.name } : e)),
        )
      }
    },
    [departments],
  )

  const value = useMemo<HRContextValue>(
    () => ({
      employees,
      departments,
      leaves,
      attendance,
      role,
      canApprove: role === 'HR Admin',
      setRole,
      getEmployee,
      addEmployee,
      updateEmployee,
      deactivateEmployee,
      addLeave,
      setLeaveStatus,
      addDepartment,
      updateDepartment,
    }),
    [employees, departments, leaves, attendance, role, getEmployee, addEmployee, updateEmployee, deactivateEmployee, addLeave, setLeaveStatus, addDepartment, updateDepartment],
  )

  return <HRContext.Provider value={value}>{children}</HRContext.Provider>
}

export function useHR() {
  const ctx = useContext(HRContext)
  if (!ctx) throw new Error('useHR must be used within HRProvider')
  return ctx
}
