import type { Metadata } from 'next'
import { DepartmentsView } from '@/components/departments/departments-view'

export const metadata: Metadata = { title: 'Departments — Northwind HR' }

export default function DepartmentsPage() {
  return <DepartmentsView />
}
