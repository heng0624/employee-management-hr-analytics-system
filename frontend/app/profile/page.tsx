
"use client";

import { useEffect, useState } from "react";
import { BriefcaseBusiness } from "lucide-react";

import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ProfileInformation,
  type EmployeeProfile,
} from "@/components/profile/profile-information";

import { ChangePassword } from "@/components/profile/change-password";

export default function ProfilePage() {
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);

  const [employeeName, setEmployeeName] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest<EmployeeProfile>("/employees/me");

      setProfile(data);
      setEmployeeName(data.employee_name);
      setPhone(data.phone || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSaveProfile(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updated = await apiRequest<EmployeeProfile>(
        "/employees/me/profile",
        {
          method: "PUT",
          body: JSON.stringify({
            employee_name: employeeName.trim(),
            phone: phone.trim() || null,
          }),
        }
      );

      setProfile(updated);
      setEmployeeName(updated.employee_name);
      setPhone(updated.phone || "");

      // Synchronize the name displayed in the TopBar.
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...parsedUser,
            employee_name: updated.employee_name,
          })
        );
        window.dispatchEvent(new Event("profile-updated"));
      }

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  function handlePasswordMessage(message: string, isError = false) {
    setError(isError ? message : "");
    setSuccess(isError ? "" : message);
  }

  const initials =
    profile?.employee_name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6">
        <p className="text-sm text-destructive">
          {error || "Unable to load profile."}
        </p>

        <Button className="mt-4" onClick={loadProfile}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          My Profile
        </h1>

        <p className="text-sm text-muted-foreground">
          View and manage your personal information and account security.
        </p>
      </div>

      {(error || success) && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            error
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
          }`}
        >
          {error || success}
        </div>
      )}

      {/* Employee Profile Header */}
      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-6 sm:flex-row">
          <Avatar className="size-20">
            <AvatarFallback className="bg-primary text-xl text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-semibold">
              {profile.employee_name}
            </h2>

            <p className="text-sm text-muted-foreground">
              {profile.job_title || "No job title assigned"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {profile.role}
            </p>
          </div>

          <div className="sm:ml-auto">
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
              {profile.employment_status}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information Component */}
      <ProfileInformation
        profile={profile}
        employeeName={employeeName}
        setEmployeeName={setEmployeeName}
        phone={phone}
        setPhone={setPhone}
        saving={saving}
        onSubmit={handleSaveProfile}
      />

      {/* Employment Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BriefcaseBusiness className="size-5" />
            Employment Information
          </CardTitle>

          <CardDescription>
            Your employment details are managed by HR.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">
                Department ID
              </p>
              <p className="mt-1 font-medium">
                {profile.department_id}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Job Title
              </p>
              <p className="mt-1 font-medium">
                {profile.job_title || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Hire Date
              </p>
              <p className="mt-1 font-medium">
                {new Date(profile.hire_date).toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Role
              </p>
              <p className="mt-1 font-medium">
                {profile.role}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Component */}
      <ChangePassword onMessage={handlePasswordMessage} />
    </div>
  );
}
