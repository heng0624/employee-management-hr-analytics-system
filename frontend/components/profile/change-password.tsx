
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { LockKeyhole } from "lucide-react";

import { apiRequest } from "@/lib/api";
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

type Props = {
  onMessage: (message: string, isError?: boolean) => void;
};

export function ChangePassword({ onMessage }: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onMessage("");

    if (newPassword.length < 8) {
      onMessage(
        "New password must contain at least 8 characters.",
        true
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      onMessage(
        "New password and confirmation do not match.",
        true
      );
      return;
    }

    try {
      setChangingPassword(true);

      const result = await apiRequest<{ message: string }>(
        "/employees/me/change-password",
        {
          method: "PUT",
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      onMessage(result.message);
    } catch (err) {
      onMessage(
        err instanceof Error
          ? err.message
          : "Failed to change password.",
        true
      );
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockKeyhole className="size-5" />
          Change Password
        </CardTitle>
        <CardDescription>
          Use a strong password with at least 8 characters.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Current Password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
            </div>

            <div className="space-y-2">
              <Label>Confirm New Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={changingPassword}>
              {changingPassword ? "Updating..." : "Change Password"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
