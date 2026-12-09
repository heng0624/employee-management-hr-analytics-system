import type { Metadata } from 'next'
import { EmployeesView } from '@/components/employees/employees-view'

export const metadata: Metadata = { title: 'Employees — Northwind HR' }

export default function EmployeesPage() {
  return <EmployeesView />
}
