
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

type Employee = {
  employee_id: number;
  employee_name: string;
  email: string;
  department_id: number;
};

type Department = {
  department_id: number;
  department_name: string;
};

export default function ApiTestPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    async function testAPIs() {
      const newErrors: string[] = [];

      try {
        const employeeData = await apiRequest<Employee[]>("/employees/");
        setEmployees(employeeData);
      } catch (error) {
        newErrors.push(
          `Employee API: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }

      try {
        const departmentData =
          await apiRequest<Department[]>("/departments/");
        setDepartments(departmentData);
      } catch (error) {
        newErrors.push(
          `Department API: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }

      setErrors(newErrors);
      setLoading(false);
    }

    testAPIs();
  }, []);

  if (loading) {
    return <main className="p-8">Testing API connections...</main>;
  }

  return (
    <main className="space-y-6 p-8">
      <h1 className="text-2xl font-bold">
        Employee & Department API Test
      </h1>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Employee API</h2>
        <p>Records retrieved: {employees.length}</p>

        {employees.map((employee) => (
          <div key={employee.employee_id} className="rounded border p-3">
            <p>{employee.employee_name}</p>
            <p>{employee.email}</p>
            <p>Department ID: {employee.department_id}</p>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Department API</h2>
        <p>Records retrieved: {departments.length}</p>

        {departments.map((department) => (
          <div key={department.department_id} className="rounded border p-3">
            {department.department_name}
          </div>
        ))}
      </section>

      {errors.length > 0 && (
        <section className="space-y-2 text-red-500">
          <h2 className="font-semibold">API Errors</h2>
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </section>
      )}
    </main>
  );
}
