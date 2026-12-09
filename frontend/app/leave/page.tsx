import type { Metadata } from 'next'
import { LeaveView } from '@/components/leave/leave-view'

export const metadata: Metadata = { title: 'Leave Applications — Northwind HR' }

export default function LeavePage() {
  return <LeaveView />
}
