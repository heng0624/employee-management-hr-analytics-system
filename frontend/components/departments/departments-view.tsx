
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Pencil, Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { EmployeeAvatar } from "@/components/shared/employee-cell";
import { PageHeading, PageSection } from "@/components/shared/page-toolbar";

import { apiRequest } from "@/lib/api";
import type { Employee, Department } from "@/lib/employee-api";

import { DepartmentFormDialog } from "./department-form-dialog";

export function DepartmentsView() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const [departmentData, employeeData] = await Promise.all([
        apiRequest<Department[]>("/departments/"),
        apiRequest<Employee[]>("/employees/"),
      ]);

      setDepartments(departmentData);
      setEmployees(employeeData);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load departments.";

      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.employment_status === "Active"),
    [employees]
  );

  const membersOf = (departmentId: number) =>
    activeEmployees.filter(
      (employee) => employee.department_id === departmentId
    );

  const largest = Math.max(
    1,
    ...departments.map((department) => membersOf(department.department_id).length)
  );

  function openEdit(department: Department | null) {
    setEditing(department);
    setFormOpen(true);
  }

  async function handleDelete(department: Department) {
    const memberCount = employees.filter(
      (employee) => employee.department_id === department.department_id
    ).length;

    if (memberCount > 0) {
      toast.error(
        "Cannot delete this department because employees are assigned to it."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.department_name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/departments/${department.department_id}`, {
        method: "DELETE",
      });

      toast.success(`${department.department_name} was deleted.`);
      await fetchData();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete department."
      );
    }
  }

  return (
    <PageSection>
      <PageHeading
        title="Departments"
        description={`${departments.length} departments · ${activeEmployees.length} active members`}
        actions={
          <Button onClick={() => openEdit(null)}>
            <Plus data-icon="inline-start" />
            Add Department
          </Button>
        }
      />

      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">
          Loading departments...
        </Card>
      ) : loadError ? (
        <Card className="p-8 text-center">
          <p className="text-destructive">{loadError}</p>
          <Button className="mt-4" onClick={fetchData}>
            Retry
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {departments.map((department) => {
              const members = membersOf(department.department_id);

              return (
                <Card
                  key={department.department_id}
                  className="shadow-sm"
                >
                  <CardHeader className="flex flex-row items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Building2 className="size-5" aria-hidden="true" />
                      </span>

                      <div>
                        <CardTitle>{department.department_name}</CardTitle>
                        <CardDescription className="mt-1 line-clamp-2">
                          {department.description || "No description"}
                        </CardDescription>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEdit(department)}
                      aria-label={`Edit ${department.department_name}`}
                    >
                      <Pencil />
                    </Button>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Users className="size-4" aria-hidden="true" />
                          Active employees
                        </span>

                        <span className="font-semibold">{members.length}</span>
                      </div>

                      <div
                        className="h-1.5 overflow-hidden rounded-full bg-muted"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${(members.length / largest) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex -space-x-2">
                      {members.slice(0, 5).map((member) => (
                        <EmployeeAvatar
                          key={member.employee_id}
                          name={member.employee_name}
                          className="size-8 ring-2 ring-card"
                        />
                      ))}

                      {members.length > 5 && (
                        <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground ring-2 ring-card">
                          +{members.length - 5}
                        </span>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="flex items-center justify-between gap-3 border-t text-sm">
                    <span className="text-xs text-muted-foreground">
                      Department ID: {department.department_id}
                    </span>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => handleDelete(department)}
                    >
                      Delete
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          <Card className="gap-0 py-0 shadow-sm">
            <div className="border-b p-4">
              <h3 className="font-semibold">Department list</h3>
              <p className="text-sm text-muted-foreground">
                Overview of all departments and their active employees.
              </p>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="pl-4">Department</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Employees</TableHead>
                  <TableHead className="pr-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {departments.map((department) => (
                  <TableRow key={department.department_id}>
                    <TableCell className="pl-4 font-medium">
                      {department.department_name}
                    </TableCell>

                    <TableCell className="max-w-xs truncate text-muted-foreground">
                      {department.description || "—"}
                    </TableCell>

                    <TableCell className="text-right tabular-nums">
                      {membersOf(department.department_id).length}
                    </TableCell>

                    <TableCell className="pr-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(department)}
                      >
                        <Pencil data-icon="inline-start" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {departments.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No departments found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </>
      )}

      <DepartmentFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) fetchData();
        }}
        department={editing}
      />
    </PageSection>
  );
}
