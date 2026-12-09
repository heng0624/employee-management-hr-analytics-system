
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { TopBar } from "@/components/layout/top-bar";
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

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === "/login";
  const [checkingAuth, setCheckingAuth] = useState(!isLoginPage);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isLoginPage) {
      setCheckingAuth(false);
      setAuthorized(false);
      return;
    }

    let cancelled = false;

    async function verifyUser() {
      setCheckingAuth(true);

      const token = localStorage.getItem("access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const user = await apiRequest<UserProfile>("/auth/me");

        if (cancelled) return;

        localStorage.setItem("user", JSON.stringify(user));
        setAuthorized(true);
      } catch {
        if (cancelled) return;

        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        router.replace("/login");
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      }
    }

    verifyUser();

    return () => {
      cancelled = true;
    };
  }, [isLoginPage, pathname, router]);

  if (isLoginPage) {
    return <main className="min-h-svh">{children}</main>;
  }

  if (checkingAuth || !authorized) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Checking authentication...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <TopBar />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
