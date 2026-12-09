
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, MoreHorizontal, Pencil, Plus, Search, UserX } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmployeeCell } from "@/components/shared/employee-cell";
import { FilterSelect, toOptions } from "@/components/shared/filter-select";
import { EmptyRow, PageHeading, PageSection } from "@/components/shared/page-toolbar";
import { StatusBadge } from "@/components/shared/status-badge";

import { apiRequest } from "@/lib/api";
import type { Employee, Department } from "@/lib/employee-api";

import { EmployeeDetailsSheet } from "./employee-details-sheet";
import { EmployeeFormDialog } from "./employee-form-dialog";

const ALL = "all";

type EmployeeWithDepartment = Employee & {
  department_name: string;
};

export function EmployeesView() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [viewing, setViewing] = useState<Employee | null>(null);
  const [deactivating, setDeactivating] = useState<Employee | null>(null);

  const currentUser =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "null")
      : null;

  const canDeactivate = currentUser?.role === "Admin";

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const [employeeData, departmentData] = await Promise.all([
        apiRequest<Employee[]>("/employees/"),
        apiRequest<Department[]>("/departments/"),
      ]);

      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load employees.";

      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const departmentMap = useMemo(
    () =>
      new Map(
        departments.map((d) => [d.department_id, d.department_name])
      ),
    [departments]
  );

  const employeesWithDepartment: EmployeeWithDepartment[] = useMemo(
    () =>
      employees.map((employee) => ({
        ...employee,
        department_name:
          departmentMap.get(employee.department_id) ?? "Unknown Department",
      })),
    [employees, departmentMap]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return employeesWithDepartment.filter((employee) => {
      const matchesQuery =
        !q ||
        employee.employee_name.toLowerCase().includes(q) ||
        employee.email.toLowerCase().includes(q) ||
        String(employee.employee_id).includes(q) ||
        (employee.job_title ?? "").toLowerCase().includes(q);

      const matchesDepartment =
        department === ALL ||
        String(employee.department_id) === department;

      const matchesStatus =
        status === ALL || employee.employment_status === status;

      return matchesQuery && matchesDepartment && matchesStatus;
    });
  }, [employeesWithDepartment, query, department, status]);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(employee: Employee) {
    setViewing(null);
    setEditing(employee);
    setFormOpen(true);
  }

  async function handleDeactivate() {
    if (!deactivating) return;

    try {
      await apiRequest(`/employees/${deactivating.employee_id}`, {
        method: "DELETE",
      });

      toast.success(
        `${deactivating.employee_name} has been deactivated.`
      );

      setDeactivating(null);
      await fetchData();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to deactivate employee."
      );
    }
  }

  return (
    <PageSection>
      <PageHeading
        title="Employee Directory"
        description={`${employees.length} employees across ${departments.length} departments`}
        actions={
          <Button onClick={openAdd}>
            <Plus data-icon="inline-start" />
            Add Employee
          </Button>
        }
      />

      {loading ? (
        <Card className="p-8 text-center text-muted-foreground">
          Loading employees...
        </Card>
      ) : loadError ? (
        <Card className="p-8 text-center">
          <p className="text-destructive">{loadError}</p>
          <Button className="mt-4" onClick={fetchData}>
            Retry
          </Button>
        </Card>
      ) : (
        <Card className="gap-0 py-0 shadow-sm">
          <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, ID or position"
                aria-label="Search employees"
                className="h-9 bg-card pl-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 md:flex">
              <FilterSelect
                label="Filter by department"
                value={department}
                onChange={setDepartment}
                className="md:w-48"
                options={[
                  { label: "All departments", value: ALL },
                  ...departments.map((d) => ({
                    label: d.department_name,
                    value: String(d.department_id),
                  })),
                ]}
              />

              <FilterSelect
                label="Filter by status"
                value={status}
                onChange={setStatus}
                className="md:w-40"
                options={[
                  { label: "All statuses", value: ALL },
                  ...toOptions(["Active", "Inactive", "Resigned"]),
                ]}
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="pl-4">Employee</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="hidden lg:table-cell">
                  Role
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Joined
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.length === 0 ? (
                <EmptyRow
                  colSpan={7}
                  message="No employees match your filters."
                />
              ) : (
                filtered.map((employee) => (
                  <TableRow key={employee.employee_id}>
                    <TableCell className="pl-4">
                      <button
                        type="button"
                        onClick={() => setViewing(employee)}
                        className="rounded-md text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <EmployeeCell
                          name={employee.employee_name}
                          subtitle={employee.job_title || employee.email}
                        />
                      </button>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {employee.employee_id}
                    </TableCell>

                    <TableCell>
                      {departmentMap.get(employee.department_id) ??
                        "Unknown Department"}
                    </TableCell>

                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {employee.role}
                    </TableCell>

                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {employee.hire_date}
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={employee.employment_status} />
                    </TableCell>

                    <TableCell className="pr-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${employee.employee_name}`}
                            />
                          }
                        >
                          <MoreHorizontal />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuItem
                            onClick={() => setViewing(employee)}
                          >
                            <Eye />
                            View details
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => openEdit(employee)}
                          >
                            <Pencil />
                            Edit
                          </DropdownMenuItem>

                          {canDeactivate && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                disabled={
                                  employee.employment_status === "Inactive"
                                }
                                onClick={() => setDeactivating(employee)}
                              >
                                <UserX />
                                Deactivate
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="border-t px-4 py-3 text-xs text-muted-foreground">
            Showing {filtered.length} of {employees.length} employees
          </div>
        </Card>
      )}

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) fetchData();
        }}
        employee={editing}
      />

      <EmployeeDetailsSheet
         employee={viewing}
         departmentName={
           viewing
            ? departmentMap.get(viewing.department_id) ?? "Unknown Department"
                   : ""
        }
        onOpenChange={(open) => !open && setViewing(null)}
        onEdit={openEdit}
         />

      <ConfirmDialog
        open={Boolean(deactivating)}
        onOpenChange={(open) => !open && setDeactivating(null)}
        title={`Deactivate ${deactivating?.employee_name ?? "employee"}?`}
        description="Their employment status will be changed to Inactive."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
      />
    </PageSection>
  );
}
