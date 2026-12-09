
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Briefcase, LifeBuoy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getActiveNav, navItems, type UserRole } from './nav-items'

type UserProfile = {
  role: UserRole
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = getActiveNav(pathname)

  const [userRole, setUserRole] = useState<UserProfile['role'] | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')

    if (storedUser) {
      try {
        const user: UserProfile = JSON.parse(storedUser)
        setUserRole(user.role)
      } catch {
        setUserRole(null)
      }
    }
  }, [])

  const filteredNavItems = navItems.filter((item) =>
    userRole ? item.roles.includes(userRole) : false
  )

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Briefcase className="size-5" aria-hidden="true" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-sidebar-accent-foreground">
            Northwind HR
          </p>
          <p className="text-xs text-sidebar-foreground/70">
            People Platform
          </p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[11px] font-medium tracking-wider text-sidebar-foreground/50 uppercase">
          Menu
        </p>

        <ul className="flex flex-col gap-1">
          {filteredNavItems.map((item) => {
            const isActive = item.href === active.href
            const Icon = item.icon

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                      : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )}
                >
                  <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-start gap-3 rounded-lg bg-sidebar-accent p-3">
          <LifeBuoy className="mt-0.5 size-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-sidebar-accent-foreground">
              Need help?
            </p>
            <p className="text-xs text-sidebar-foreground/70">
              Contact people-ops@northwind.co
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
