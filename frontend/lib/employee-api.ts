
export type Employee = {
  employee_id: number;
  department_id: number;
  employee_name: string;
  email: string;
  role: "Admin" | "HR Manager" | "Employee";
  job_title: string | null;
  phone: string | null;
  hire_date: string;
  employment_status: "Active" | "Inactive" | "Resigned";
  created_at?: string | null;
};

export type Department = {
  department_id: number;
  department_name: string;
  description?: string | null;
};

export type EmployeeCreate = {
  department_id: number;
  employee_name: string;
  email: string;
  password: string;
  role: Employee["role"];
  job_title?: string | null;
  phone?: string | null;
  hire_date: string;
};

export type EmployeeUpdate = {
  department_id?: number;
  employee_name?: string;
  email?: string;
  role?: Employee["role"];
  job_title?: string | null;
  phone?: string | null;
  hire_date?: string;
  employment_status?: Employee["employment_status"];
};
