
"use client";

import { useEffect, useState } from "react";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { DepartmentChart } from "@/components/dashboard/department-chart";
import { AttendanceChart } from "@/components/dashboard/attendance-chart";
import { LeaveChart } from "@/components/dashboard/leave-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { PageHeading, PageSection } from "@/components/shared/page-toolbar";

type UserProfile = {
  employee_id: number;
  employee_name: string;
  email: string;
  role: string;
  department_id: number;
  job_title: string | null;
  employment_status: string;
};

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser) as UserProfile);
      } catch {
        localStorage.removeItem("user");
      }
    }
  }, []);

  const today = new Date().toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <PageSection>
      <PageHeading
        title={`Welcome back, ${user?.employee_name || "User"}`}
        description={`Here's what's happening with your workforce today, ${today}.`}
      />

      <DashboardStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AttendanceChart />
        </div>
        <DepartmentChart />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <LeaveChart />
        </div>
        <RecentActivity />
      </div>
    </PageSection>
  );
}
