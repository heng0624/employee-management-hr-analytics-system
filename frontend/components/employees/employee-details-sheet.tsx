
"use client";

import {
  Briefcase,
  Building2,
  CalendarDays,
  Mail,
  Phone,
} from "lucide-react";

import type { Employee } from "@/lib/employee-api";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { EmployeeAvatar } from "@/components/shared/employee-cell";
import { StatusBadge } from "@/components/shared/status-badge";

type Props = {
  employee: Employee | null;
  departmentName: string;
  onOpenChange: (open: boolean) => void;
  onEdit: (employee: Employee) => void;
};

export function EmployeeDetailsSheet({
  employee,
  departmentName,
  onOpenChange,
  onEdit,
}: Props){
  return (
    <Sheet open={Boolean(employee)} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {employee && (
          <>
            <SheetHeader className="gap-4">
              <div className="flex items-center gap-4">
                <EmployeeAvatar
                  name={employee.employee_name}
                  className="size-14 text-base"
                />

                <div className="min-w-0">
                  <SheetTitle className="text-lg">
                    {employee.employee_name}
                  </SheetTitle>

                  <SheetDescription>
                    {employee.job_title || "No job title specified"}
                  </SheetDescription>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={employee.employment_status} />

                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {employee.role}
                </span>

                <span className="text-xs text-muted-foreground">
                  ID: {employee.employee_id}
                </span>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-6 px-4">
              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold">Contact</h3>

                <Detail
                  icon={Mail}
                  label="Email"
                  value={employee.email}
                />

                <Detail
                  icon={Phone}
                  label="Phone"
                  value={employee.phone || "—"}
                />
              </section>

              <Separator />

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold">Employment</h3>

                <Detail
                  icon={Building2}
                  label="Department ID"
                  value={departmentName}
                />

                <Detail
                  icon={Briefcase}
                  label="Position"
                  value={employee.job_title || "—"}
                />

                <Detail
                  icon={CalendarDays}
                  label="Hire date"
                  value={employee.hire_date}
                />

                <Detail
                  icon={Briefcase}
                  label="Role"
                  value={employee.role}
                />
              </section>
            </div>

            <SheetFooter>
              <Button onClick={() => onEdit(employee)}>
                Edit details
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
    </div>
  );
}
