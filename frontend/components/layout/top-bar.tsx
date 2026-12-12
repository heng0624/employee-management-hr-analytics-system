
"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, ChevronDown, Menu, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { getActiveNav } from "./nav-items";
import { SidebarNav } from "./sidebar-nav";
import { apiRequest } from "@/lib/api";

type UserProfile = {
  employee_id: number;
  employee_name: string;
  email: string;
  role: string;
  department_id: number;
  job_title: string | null;
  employment_status: string;
};

type LeaveNotification = {
  leave_id: number;
  employee_id: number;
  status: "Pending" | "Approved" | "Rejected" | "Cancelled";
  created_at: string | null;
  approved_at: string | null;
};

type EmployeeSummary = {
  employee_id: number;
  employee_name: string;
};

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  timestamp: string | null;
};

export function TopBar() {
  const pathname = usePathname();
  const active = getActiveNav(pathname);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);

  const loadNotifications = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      const currentUser = JSON.parse(storedUser) as UserProfile;
      const readKey = `notification-read:${currentUser.employee_id}`;
      setReadNotificationIds(
        JSON.parse(localStorage.getItem(readKey) || "[]") as string[]
      );

      const leaves = await apiRequest<LeaveNotification[]>("/leave-requests/");

      if (currentUser.role === "Admin" || currentUser.role === "HR Manager") {
        const employees = await apiRequest<EmployeeSummary[]>("/employees/");
        const employeeNames = new Map(
          employees.map((employee) => [
            employee.employee_id,
            employee.employee_name,
          ])
        );

        setNotifications(
          leaves
            .filter((leave) => leave.status === "Pending")
            .sort(
              (a, b) =>
                new Date(b.created_at || 0).getTime() -
                new Date(a.created_at || 0).getTime()
            )
            .slice(0, 8)
            .map((leave) => ({
              id: `leave-pending-${leave.leave_id}`,
              title: "New leave request",
              message: `${
                employeeNames.get(leave.employee_id) ||
                `Employee #${leave.employee_id}`
              } has submitted a leave request.`,
              timestamp: leave.created_at,
            }))
        );
      } else {
        setNotifications(
          leaves
            .filter((leave) =>
              ["Approved", "Rejected", "Cancelled"].includes(leave.status)
            )
            .sort(
              (a, b) =>
                new Date(b.approved_at || b.created_at || 0).getTime() -
                new Date(a.approved_at || a.created_at || 0).getTime()
            )
            .slice(0, 8)
            .map((leave) => ({
              id: `leave-${leave.status.toLowerCase()}-${leave.leave_id}`,
              title: `Leave ${leave.status.toLowerCase()}`,
              message:
                leave.status === "Approved"
                  ? "Your leave request was approved."
                  : leave.status === "Rejected"
                    ? "Your leave request was rejected."
                    : "Your leave request was cancelled.",
              timestamp: leave.approved_at || leave.created_at,
            }))
        );
      }
    } catch {
      // Keep the last known notifications if a refresh fails.
    }
  }, []);

  useEffect(() => {
  function loadStoredUser() {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser) as UserProfile);
      } catch {
        localStorage.removeItem("user");
        setUser(null);
      }
    }
  }

  loadStoredUser();

  window.addEventListener("profile-updated", loadStoredUser);
  loadNotifications();
  window.addEventListener("leave-updated", loadNotifications);
  const refreshTimer = window.setInterval(loadNotifications, 30000);

  return () => {
    window.removeEventListener("profile-updated", loadStoredUser);
    window.removeEventListener("leave-updated", loadNotifications);
    window.clearInterval(refreshTimer);
  };
}, [loadNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !readNotificationIds.includes(notification.id)
  ).length;

  function formatNotificationTime(timestamp: string | null) {
    if (!timestamp) return "";

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString("en-MY", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function handleNotificationsOpen(open: boolean) {
    setNotificationsOpen(open);

    if (!open || notifications.length === 0) return;

    const notificationIds = notifications.map((notification) => notification.id);
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    const currentUser = JSON.parse(storedUser) as UserProfile;
    const readKey = `notification-read:${currentUser.employee_id}`;
    localStorage.setItem(readKey, JSON.stringify(notificationIds));
    setReadNotificationIds(notificationIds);
  }

  const initials =
    user?.employee_name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur md:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" />
      </Button>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-72 border-none p-0"
          showCloseButton={false}
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-foreground">
          {active.label}
        </h1>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">
          {active.description}
        </p>
      </div>

      {/* Notifications */}
      <DropdownMenu open={notificationsOpen} onOpenChange={handleNotificationsOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notifications"
            />
          }
        >
          <Bell className="size-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {notifications.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              No notifications available yet.
            </p>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="items-start gap-3 py-3"
                onClick={() => router.push("/leave")}
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CalendarDays className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">
                    {notification.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {notification.message}
                  </span>
                  {notification.timestamp && (
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {formatNotificationTime(notification.timestamp)}
                    </span>
                  )}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Authenticated user profile */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="h-10 gap-2 px-1.5 sm:px-2"
              aria-label="Open user menu"
            />
          }
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-medium">
              {user?.employee_name || "Loading..."}
            </span>
            <span className="block text-xs text-muted-foreground">
              {user?.role || ""}
            </span>
          </span>

          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="font-normal">
              <span className="block truncate font-medium">
                {user?.employee_name || "User"}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {user?.email || ""}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {user?.role || ""}
              </span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => router.push("/profile")}>
           <UserRound className="mr-2 size-4" />
            Profile Settings
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={logout}
            className="text-destructive focus:text-destructive"
          >
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
