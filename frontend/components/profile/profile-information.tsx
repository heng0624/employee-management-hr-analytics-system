
"use client";

import type { FormEvent } from "react";
import { UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type EmployeeProfile = {
  employee_id: number;
  department_id: number;
  employee_name: string;
  email: string;
  role: string;
  job_title: string | null;
  phone: string | null;
  hire_date: string;
  employment_status: string;
};

type Props = {
  profile: EmployeeProfile;
  employeeName: string;
  setEmployeeName: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  saving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function ProfileInformation({
  profile,
  employeeName,
  setEmployeeName,
  phone,
  setPhone,
  saving,
  onSubmit,
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserRound className="size-5" />
          Personal Information
        </CardTitle>
        <CardDescription>
          Update your name and contact number.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Employee Name</Label>
              <Input
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input value={profile.email} disabled />
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
              />
            </div>

            <div className="space-y-2">
              <Label>Employee ID</Label>
              <Input value={String(profile.employee_id)} disabled />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
