
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  LayoutDashboard,
  Users,
  Wallet,
  History,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type UserRole = 'Admin' | 'HR Manager' | 'Employee'

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  description: string
  roles: readonly UserRole[]
}

export const navItems: readonly NavItem[] = [
  {
    href: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Workforce overview and key HR metrics',
    roles: ['Admin', 'HR Manager', 'Employee'],
  },
  {
    href: '/employees',
    label: 'Employees',
    icon: Users,
    description: 'Manage employee records and profiles',
    roles: ['Admin', 'HR Manager'],
  },
  {
    href: '/attendance',
    label: 'Attendance',
    icon: CalendarCheck,
    description: 'Daily check-in and check-out records',
    roles: ['Admin', 'HR Manager', 'Employee'],
  },
  {
    href: '/leave',
    label: 'Leave Applications',
    icon: CalendarDays,
    description: 'Review and submit leave requests',
    roles: ['Admin', 'HR Manager', 'Employee'],
  },
  {
    href: '/leave-balances',
    label: 'Leave Balance',
    icon: Wallet,
    description: 'Manage employee leave entitlements and balances',
    roles: ['Admin', 'HR Manager'],
  },
  {
    href: '/departments',
    label: 'Departments',
    icon: Building2,
    description: 'Organisational structure and teams',
    roles: ['Admin', 'HR Manager'],
  },
  {
  href: '/audit-logs',
  label: 'Audit Logs',
  icon: History,
  description: 'Monitor and review system activities',
  roles: ['Admin', 'HR Manager'],
  },
]


export function getActiveNav(pathname: string) {
  const normalizedPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  return (
    navItems.find((item) => {
      if (item.href === '/') {
        return normalizedPath === '/'
      }

      return (
        normalizedPath === item.href ||
        normalizedPath.startsWith(`${item.href}/`)
      )
    }) ?? navItems[0]
  )
}

