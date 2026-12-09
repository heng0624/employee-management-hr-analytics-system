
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
import { Label } from "@/components/ui/label";

import { FilterSelect } from "@/components/shared/filter-select";
import { apiRequest } from "@/lib/api";
import type {
  Employee,
  Department,
  EmployeeCreate,
  EmployeeUpdate,
} from "@/lib/employee-api";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee?: Employee | null;
};

type EmployeeDraft = {
  employee_name: string;
  email: string;
  password: string;
  phone: string;
  department_id: string;
  job_title: string;
  role: Employee["role"];
  hire_date: string;
  employment_status: Employee["employment_status"];
};

function emptyDraft(departmentId = ""): EmployeeDraft {
  return {
    employee_name: "",
    email: "",
    password: "",
    phone: "",
    department_id: departmentId,
    job_title: "",
    role: "Employee",
    hire_date: new Date().toISOString().slice(0, 10),
    employment_status: "Active",
  };
}

export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {open && (
          <EmployeeForm
            key={employee?.employee_id ?? "new"}
            employee={employee}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function EmployeeForm({
  employee,
  onDone,
}: {
  employee?: Employee | null;
  onDone: () => void;
}) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState<EmployeeDraft>(() =>
    employee
      ? {
          employee_name: employee.employee_name,
          email: employee.email,
          password: "",
          phone: employee.phone ?? "",
          department_id: String(employee.department_id),
          job_title: employee.job_title ?? "",
          role: employee.role,
          hire_date: employee.hire_date,
          employment_status: employee.employment_status,
        }
      : emptyDraft()
  );

  const isEdit = Boolean(employee);

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const data = await apiRequest<Department[]>("/departments/");
        setDepartments(data);

        if (!employee && data.length > 0) {
          setDraft((prev) => ({
            ...prev,
            department_id: String(data[0].department_id),
          }));
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load departments."
        );
      } finally {
        setDepartmentsLoading(false);
      }
    }

    fetchDepartments();
  }, [employee]);

  function update<K extends keyof EmployeeDraft>(
    key: K,
    value: EmployeeDraft[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = draft.employee_name.trim();
    const email = draft.email.trim();
    const jobTitle = draft.job_title.trim();

    if (!name || !email || !draft.department_id || !draft.hire_date) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!employee && !draft.password.trim()) {
      toast.error("Password is required for a new employee.");
      return;
    }

    if (!employee && draft.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    setSaving(true);

    try {
      if (employee) {
        const payload: EmployeeUpdate = {
          department_id: Number(draft.department_id),
          employee_name: name,
          email,
          role: draft.role,
          job_title: jobTitle || null,
          phone: draft.phone.trim() || null,
          hire_date: draft.hire_date,
          employment_status: draft.employment_status,
        };

        await apiRequest<Employee>(
          `/employees/${employee.employee_id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        toast.success(`${name}'s details were updated.`);
      } else {
        const payload: EmployeeCreate = {
          department_id: Number(draft.department_id),
          employee_name: name,
          email,
          password: draft.password,
          role: draft.role,
          job_title: jobTitle || null,
          phone: draft.phone.trim() || null,
          hire_date: draft.hire_date,
        };

        await apiRequest<Employee>("/employees/", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        toast.success(`${name} was added successfully.`);
      }

      onDone();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save employee."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "Edit employee" : "Add new employee"}
        </DialogTitle>

        <DialogDescription>
          {isEdit
            ? `Update the record for employee ID ${employee?.employee_id}.`
            : "Create a new employee record. Fields marked * are required."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name *" id="emp-name">
          <Input
            id="emp-name"
            value={draft.employee_name}
            onChange={(e) => update("employee_name", e.target.value)}
            placeholder="Jane Cooper"
            required
          />
        </Field>

        <Field label="Work email *" id="emp-email">
          <Input
            id="emp-email"
            type="email"
            value={draft.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="jane@example.com"
            required
          />
        </Field>

        {!isEdit && (
          <Field label="Password *" id="emp-password">
            <Input
              id="emp-password"
              type="password"
              value={draft.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
              required
            />
          </Field>
        )}

        <Field label="Job title" id="emp-position">
          <Input
            id="emp-position"
            value={draft.job_title}
            onChange={(e) => update("job_title", e.target.value)}
            placeholder="Software Developer"
          />
        </Field>

        <Field label="Phone" id="emp-phone">
          <Input
            id="emp-phone"
            type="tel"
            value={draft.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="+60 12-345 6789"
          />
        </Field>

        <Field label="Department *" id="emp-department">
          <FilterSelect
            id="emp-department"
            label="Department"
            value={draft.department_id}
            onChange={(value) => update("department_id", value)}
            options={departments.map((d) => ({
              label: d.department_name,
              value: String(d.department_id),
            }))}
          />

          {departmentsLoading && (
            <p className="text-xs text-muted-foreground">
              Loading departments...
            </p>
          )}
        </Field>

        <Field label="Role *" id="emp-role">
          <FilterSelect
            id="emp-role"
            label="Role"
            value={draft.role}
            onChange={(value) =>
              update("role", value as Employee["role"])
            }
            options={[
              { label: "Employee", value: "Employee" },
              { label: "HR Manager", value: "HR Manager" },
              { label: "Admin", value: "Admin" },
            ]}
          />
        </Field>

        <Field label="Hire date *" id="emp-hire-date">
          <Input
            id="emp-hire-date"
            type="date"
            value={draft.hire_date}
            onChange={(e) => update("hire_date", e.target.value)}
            required
          />
        </Field>

        {isEdit && (
          <Field label="Employment status *" id="emp-status">
            <FilterSelect
              id="emp-status"
              label="Employment status"
              value={draft.employment_status}
              onChange={(value) =>
                update(
                  "employment_status",
                  value as Employee["employment_status"]
                )
              }
              options={[
                { label: "Active", value: "Active" },
                { label: "Inactive", value: "Inactive" },
                { label: "Resigned", value: "Resigned" },
              ]}
            />
          </Field>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={saving || departmentsLoading || departments.length === 0}
        >
          {saving
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Add employee"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
