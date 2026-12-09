
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Menu, UserRound } from "lucide-react";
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

type UserProfile = {
  employee_id: number;
  employee_name: string;
  email: string;
  role: string;
  department_id: number;
  job_title: string | null;
  employment_status: string;
};

export function TopBar() {
  const pathname = usePathname();
  const active = getActiveNav(pathname);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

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

  return () => {
    window.removeEventListener("profile-updated", loadStoredUser);
  };
}, []);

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

      {/* Notifications - real leave request data will be connected later */}
      <DropdownMenu>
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
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <p className="px-2 py-3 text-sm text-muted-foreground">
            No notifications available yet.
          </p>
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
