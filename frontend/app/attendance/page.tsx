import type { Metadata } from 'next'
import { AttendanceView } from '@/components/attendance/attendance-view'

export const metadata: Metadata = { title: 'Attendance — Northwind HR' }

export default function AttendancePage() {
  return <AttendanceView />
}
