
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/employees/employee-form-dialog";

import { apiRequest } from "@/lib/api";
import type { Department } from "@/lib/employee-api";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department?: Department | null;
};

function DepartmentForm({
  department,
  onDone,
}: {
  department?: Department | null;
  onDone: () => void;
}) {
  const [name, setName] = useState(department?.department_name ?? "");
  const [description, setDescription] = useState(
    department?.description ?? ""
  );
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error("Department name is required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        department_name: trimmedName,
        description: description.trim() || null,
      };

      if (department) {
        await apiRequest<Department>(
          `/departments/${department.department_id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        toast.success(`${trimmedName} was updated.`);
      } else {
        await apiRequest<Department>("/departments/", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        toast.success(`${trimmedName} department created.`);
      }

      onDone();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save department."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle>
          {department ? "Edit department" : "Add department"}
        </DialogTitle>

        <DialogDescription>
          {department
            ? "Update the department information."
            : "Create a new department in your organisation."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <Field label="Department name *" id="dept-name">
          <Input
            id="dept-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Information Technology"
            required
          />
        </Field>

        <Field label="Description" id="dept-description">
          <Textarea
            id="dept-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe the department's responsibilities."
          />
        </Field>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : department
              ? "Save changes"
              : "Create department"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <DepartmentForm
            key={department?.department_id ?? "new"}
            department={department}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
