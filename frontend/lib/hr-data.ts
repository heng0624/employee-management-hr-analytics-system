export type EmployeeStatus = 'Active' | 'Probation' | 'On Leave' | 'Inactive'
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract'

export type Employee = {
  id: string
  name: string
  email: string
  phone: string
  department: string
  position: string
  status: EmployeeStatus
  employmentType: EmploymentType
  joinDate: string
  location: string
  salary: number
}

export type Department = {
  id: string
  name: string
  head: string
  description: string
  location: string
}

export type LeaveType = 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Unpaid'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'

export type LeaveApplication = {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
  status: LeaveStatus
  appliedOn: string
}

export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'On Leave' | 'Half Day'

export type AttendanceRecord = {
  id: string
  employeeId: string
  date: string
  checkIn: string | null
  checkOut: string | null
  status: AttendanceStatus
}

export type Activity = {
  id: string
  actor: string
  action: string
  target: string
  time: string
  kind: 'hire' | 'leave' | 'update' | 'attendance' | 'department'
}

export const TODAY = '2026-11-26'

export const EMPLOYEE_STATUSES: EmployeeStatus[] = ['Active', 'Probation', 'On Leave', 'Inactive']
export const EMPLOYMENT_TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract']
export const LEAVE_TYPES: LeaveType[] = ['Annual', 'Sick', 'Personal', 'Maternity', 'Unpaid']
export const LEAVE_STATUSES: LeaveStatus[] = ['Pending', 'Approved', 'Rejected']
export const ATTENDANCE_STATUSES: AttendanceStatus[] = ['Present', 'Late', 'Absent', 'On Leave', 'Half Day']

export const initialDepartments: Department[] = [
  { id: 'D01', name: 'Engineering', head: 'Daniel Okafor', description: 'Product development, platform and infrastructure.', location: 'Floor 4' },
  { id: 'D02', name: 'Sales', head: 'Priya Raman', description: 'New business and account management.', location: 'Floor 2' },
  { id: 'D03', name: 'Marketing', head: 'Sophie Laurent', description: 'Brand, content and demand generation.', location: 'Floor 2' },
  { id: 'D04', name: 'Human Resources', head: 'Aisha Rahman', description: 'People operations, recruitment and culture.', location: 'Floor 3' },
  { id: 'D05', name: 'Finance', head: 'Marcus Chen', description: 'Accounting, payroll and financial planning.', location: 'Floor 3' },
  { id: 'D06', name: 'Operations', head: 'Elena Petrova', description: 'Facilities, procurement and logistics.', location: 'Floor 1' },
  { id: 'D07', name: 'Customer Support', head: 'James Whitfield', description: 'Customer success and technical support.', location: 'Floor 1' },
]

export const initialEmployees: Employee[] = [
  { id: 'EMP-1001', name: 'Daniel Okafor', email: 'daniel.okafor@northwind.co', phone: '+1 415 555 0101', department: 'Engineering', position: 'VP of Engineering', status: 'Active', employmentType: 'Full-time', joinDate: '2019-03-11', location: 'San Francisco', salary: 215000 },
  { id: 'EMP-1002', name: 'Priya Raman', email: 'priya.raman@northwind.co', phone: '+1 415 555 0102', department: 'Sales', position: 'Head of Sales', status: 'Active', employmentType: 'Full-time', joinDate: '2020-01-06', location: 'New York', salary: 185000 },
  { id: 'EMP-1003', name: 'Sophie Laurent', email: 'sophie.laurent@northwind.co', phone: '+1 415 555 0103', department: 'Marketing', position: 'Marketing Director', status: 'Active', employmentType: 'Full-time', joinDate: '2020-06-15', location: 'San Francisco', salary: 168000 },
  { id: 'EMP-1004', name: 'Aisha Rahman', email: 'aisha.rahman@northwind.co', phone: '+1 415 555 0104', department: 'Human Resources', position: 'HR Director', status: 'Active', employmentType: 'Full-time', joinDate: '2018-09-03', location: 'San Francisco', salary: 162000 },
  { id: 'EMP-1005', name: 'Marcus Chen', email: 'marcus.chen@northwind.co', phone: '+1 415 555 0105', department: 'Finance', position: 'Finance Controller', status: 'Active', employmentType: 'Full-time', joinDate: '2019-11-18', location: 'Chicago', salary: 174000 },
  { id: 'EMP-1006', name: 'Elena Petrova', email: 'elena.petrova@northwind.co', phone: '+1 415 555 0106', department: 'Operations', position: 'Operations Manager', status: 'Active', employmentType: 'Full-time', joinDate: '2021-02-01', location: 'Chicago', salary: 138000 },
  { id: 'EMP-1007', name: 'James Whitfield', email: 'james.whitfield@northwind.co', phone: '+1 415 555 0107', department: 'Customer Support', position: 'Support Lead', status: 'Active', employmentType: 'Full-time', joinDate: '2021-05-24', location: 'Austin', salary: 112000 },
  { id: 'EMP-1008', name: 'Hiroshi Tanaka', email: 'hiroshi.tanaka@northwind.co', phone: '+1 415 555 0108', department: 'Engineering', position: 'Senior Software Engineer', status: 'Active', employmentType: 'Full-time', joinDate: '2021-08-09', location: 'Remote', salary: 172000 },
  { id: 'EMP-1009', name: 'Grace Mensah', email: 'grace.mensah@northwind.co', phone: '+1 415 555 0109', department: 'Engineering', position: 'Frontend Engineer', status: 'On Leave', employmentType: 'Full-time', joinDate: '2022-03-14', location: 'San Francisco', salary: 148000 },
  { id: 'EMP-1010', name: 'Lucas Ferreira', email: 'lucas.ferreira@northwind.co', phone: '+1 415 555 0110', department: 'Engineering', position: 'DevOps Engineer', status: 'Active', employmentType: 'Full-time', joinDate: '2022-07-05', location: 'Remote', salary: 156000 },
  { id: 'EMP-1011', name: 'Olivia Bennett', email: 'olivia.bennett@northwind.co', phone: '+1 415 555 0111', department: 'Engineering', position: 'QA Engineer', status: 'Active', employmentType: 'Contract', joinDate: '2023-01-16', location: 'Austin', salary: 98000 },
  { id: 'EMP-1012', name: 'Mohammed Al-Sayed', email: 'mohammed.alsayed@northwind.co', phone: '+1 415 555 0112', department: 'Engineering', position: 'Backend Engineer', status: 'Probation', employmentType: 'Full-time', joinDate: '2026-10-05', location: 'San Francisco', salary: 150000 },
  { id: 'EMP-1013', name: 'Chloe Dubois', email: 'chloe.dubois@northwind.co', phone: '+1 415 555 0113', department: 'Sales', position: 'Account Executive', status: 'Active', employmentType: 'Full-time', joinDate: '2022-10-10', location: 'New York', salary: 118000 },
  { id: 'EMP-1014', name: 'Ryan Murphy', email: 'ryan.murphy@northwind.co', phone: '+1 415 555 0114', department: 'Sales', position: 'Sales Development Rep', status: 'Probation', employmentType: 'Full-time', joinDate: '2026-11-03', location: 'New York', salary: 72000 },
  { id: 'EMP-1015', name: 'Fatima Zahra', email: 'fatima.zahra@northwind.co', phone: '+1 415 555 0115', department: 'Sales', position: 'Account Manager', status: 'Active', employmentType: 'Full-time', joinDate: '2023-04-17', location: 'Chicago', salary: 104000 },
  { id: 'EMP-1016', name: 'Noah Williams', email: 'noah.williams@northwind.co', phone: '+1 415 555 0116', department: 'Marketing', position: 'Content Strategist', status: 'Active', employmentType: 'Part-time', joinDate: '2023-06-12', location: 'Remote', salary: 64000 },
  { id: 'EMP-1017', name: 'Isabella Rossi', email: 'isabella.rossi@northwind.co', phone: '+1 415 555 0117', department: 'Marketing', position: 'Product Marketing Manager', status: 'Active', employmentType: 'Full-time', joinDate: '2022-09-26', location: 'San Francisco', salary: 132000 },
  { id: 'EMP-1018', name: 'Kwame Asante', email: 'kwame.asante@northwind.co', phone: '+1 415 555 0118', department: 'Human Resources', position: 'Talent Acquisition Partner', status: 'Active', employmentType: 'Full-time', joinDate: '2023-02-20', location: 'San Francisco', salary: 96000 },
  { id: 'EMP-1019', name: 'Emma Johansson', email: 'emma.johansson@northwind.co', phone: '+1 415 555 0119', department: 'Finance', position: 'Payroll Specialist', status: 'Active', employmentType: 'Full-time', joinDate: '2024-01-08', location: 'Chicago', salary: 84000 },
  { id: 'EMP-1020', name: 'Arjun Mehta', email: 'arjun.mehta@northwind.co', phone: '+1 415 555 0120', department: 'Finance', position: 'Financial Analyst', status: 'Probation', employmentType: 'Full-time', joinDate: '2026-09-21', location: 'Chicago', salary: 92000 },
  { id: 'EMP-1021', name: 'Mia Thompson', email: 'mia.thompson@northwind.co', phone: '+1 415 555 0121', department: 'Operations', position: 'Procurement Officer', status: 'Active', employmentType: 'Full-time', joinDate: '2023-08-14', location: 'Chicago', salary: 78000 },
  { id: 'EMP-1022', name: 'Carlos Mendoza', email: 'carlos.mendoza@northwind.co', phone: '+1 415 555 0122', department: 'Operations', position: 'Facilities Coordinator', status: 'Inactive', employmentType: 'Contract', joinDate: '2022-05-02', location: 'Austin', salary: 61000 },
  { id: 'EMP-1023', name: 'Hannah Kim', email: 'hannah.kim@northwind.co', phone: '+1 415 555 0123', department: 'Customer Support', position: 'Support Specialist', status: 'Active', employmentType: 'Full-time', joinDate: '2024-03-04', location: 'Austin', salary: 66000 },
  { id: 'EMP-1024', name: 'Benjamin Clarke', email: 'benjamin.clarke@northwind.co', phone: '+1 415 555 0124', department: 'Customer Support', position: 'Technical Support Engineer', status: 'On Leave', employmentType: 'Full-time', joinDate: '2023-11-13', location: 'Remote', salary: 82000 },
  { id: 'EMP-1025', name: 'Zara Hussain', email: 'zara.hussain@northwind.co', phone: '+1 415 555 0125', department: 'Customer Support', position: 'Support Specialist', status: 'Probation', employmentType: 'Part-time', joinDate: '2026-11-10', location: 'Austin', salary: 42000 },
  { id: 'EMP-1026', name: 'Liam O’Connor', email: 'liam.oconnor@northwind.co', phone: '+1 415 555 0126', department: 'Engineering', position: 'Data Engineer', status: 'Active', employmentType: 'Full-time', joinDate: '2024-05-20', location: 'Remote', salary: 154000 },
  { id: 'EMP-1027', name: 'Ava Martinez', email: 'ava.martinez@northwind.co', phone: '+1 415 555 0127', department: 'Sales', position: 'Sales Operations Analyst', status: 'Inactive', employmentType: 'Full-time', joinDate: '2021-12-06', location: 'New York', salary: 88000 },
  { id: 'EMP-1028', name: 'Samuel Adeyemi', email: 'samuel.adeyemi@northwind.co', phone: '+1 415 555 0128', department: 'Engineering', position: 'Mobile Engineer', status: 'Active', employmentType: 'Full-time', joinDate: '2025-02-10', location: 'San Francisco', salary: 146000 },
]

export const initialLeaves: LeaveApplication[] = [
  { id: 'LV-2041', employeeId: 'EMP-1009', type: 'Maternity', startDate: '2026-11-02', endDate: '2027-02-02', reason: 'Maternity leave.', status: 'Approved', appliedOn: '2026-09-15' },
  { id: 'LV-2042', employeeId: 'EMP-1024', type: 'Sick', startDate: '2026-11-24', endDate: '2026-11-28', reason: 'Recovering from minor surgery.', status: 'Approved', appliedOn: '2026-11-21' },
  { id: 'LV-2043', employeeId: 'EMP-1013', type: 'Annual', startDate: '2026-12-21', endDate: '2027-01-02', reason: 'Year-end holiday with family.', status: 'Pending', appliedOn: '2026-11-20' },
  { id: 'LV-2044', employeeId: 'EMP-1008', type: 'Annual', startDate: '2026-12-08', endDate: '2026-12-12', reason: 'Travelling to Osaka.', status: 'Pending', appliedOn: '2026-11-22' },
  { id: 'LV-2045', employeeId: 'EMP-1016', type: 'Personal', startDate: '2026-11-30', endDate: '2026-11-30', reason: 'Moving apartments.', status: 'Pending', appliedOn: '2026-11-24' },
  { id: 'LV-2046', employeeId: 'EMP-1021', type: 'Sick', startDate: '2026-11-17', endDate: '2026-11-18', reason: 'Flu.', status: 'Approved', appliedOn: '2026-11-17' },
  { id: 'LV-2047', employeeId: 'EMP-1015', type: 'Annual', startDate: '2026-11-27', endDate: '2026-11-27', reason: 'Long weekend.', status: 'Rejected', appliedOn: '2026-11-10' },
  { id: 'LV-2048', employeeId: 'EMP-1010', type: 'Unpaid', startDate: '2027-01-12', endDate: '2027-01-23', reason: 'Extended personal travel.', status: 'Pending', appliedOn: '2026-11-25' },
  { id: 'LV-2049', employeeId: 'EMP-1019', type: 'Annual', startDate: '2026-10-20', endDate: '2026-10-24', reason: 'Vacation.', status: 'Approved', appliedOn: '2026-09-30' },
  { id: 'LV-2050', employeeId: 'EMP-1023', type: 'Personal', startDate: '2026-12-03', endDate: '2026-12-03', reason: 'Family appointment.', status: 'Pending', appliedOn: '2026-11-25' },
  { id: 'LV-2051', employeeId: 'EMP-1017', type: 'Sick', startDate: '2026-11-05', endDate: '2026-11-06', reason: 'Migraine.', status: 'Approved', appliedOn: '2026-11-05' },
  { id: 'LV-2052', employeeId: 'EMP-1006', type: 'Annual', startDate: '2026-12-15', endDate: '2026-12-19', reason: 'Holiday.', status: 'Rejected', appliedOn: '2026-11-12' },
]

export const leaveStatsByMonth = [
  { month: 'Jun', approved: 18, pending: 3, rejected: 2 },
  { month: 'Jul', approved: 26, pending: 4, rejected: 3 },
  { month: 'Aug', approved: 31, pending: 2, rejected: 4 },
  { month: 'Sep', approved: 16, pending: 5, rejected: 1 },
  { month: 'Oct', approved: 20, pending: 3, rejected: 2 },
  { month: 'Nov', approved: 22, pending: 6, rejected: 3 },
]

export const attendanceTrend = [
  { month: 'Jun', rate: 94.2, late: 4.1 },
  { month: 'Jul', rate: 92.8, late: 4.8 },
  { month: 'Aug', rate: 91.5, late: 5.3 },
  { month: 'Sep', rate: 95.1, late: 3.6 },
  { month: 'Oct', rate: 95.8, late: 3.2 },
  { month: 'Nov', rate: 96.4, late: 2.9 },
]

export const recentActivities: Activity[] = [
  { id: 'A1', actor: 'Aisha Rahman', action: 'onboarded', target: 'Zara Hussain to Customer Support', time: '2 hours ago', kind: 'hire' },
  { id: 'A2', actor: 'Daniel Okafor', action: 'approved leave for', target: 'Benjamin Clarke', time: '4 hours ago', kind: 'leave' },
  { id: 'A3', actor: 'Liam O’Connor', action: 'checked in late at', target: '09:42 AM', time: '5 hours ago', kind: 'attendance' },
  { id: 'A4', actor: 'Kwame Asante', action: 'updated the profile of', target: 'Arjun Mehta', time: 'Yesterday', kind: 'update' },
  { id: 'A5', actor: 'Elena Petrova', action: 'created department', target: 'Customer Support – Tier 2', time: 'Yesterday', kind: 'department' },
  { id: 'A6', actor: 'Aisha Rahman', action: 'onboarded', target: 'Ryan Murphy to Sales', time: '3 days ago', kind: 'hire' },
]

function seededRandom(seed: number) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

function formatTime(minutesFromMidnight: number) {
  const h = Math.floor(minutesFromMidnight / 60)
  const m = minutesFromMidnight % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function workingDays(endIso: string, count: number) {
  const days: string[] = []
  const date = new Date(`${endIso}T00:00:00Z`)
  while (days.length < count) {
    const dow = date.getUTCDay()
    if (dow !== 0 && dow !== 6) days.push(date.toISOString().slice(0, 10))
    date.setUTCDate(date.getUTCDate() - 1)
  }
  return days
}

export function generateAttendance(employees: Employee[]): AttendanceRecord[] {
  const rand = seededRandom(42)
  const records: AttendanceRecord[] = []
  const days = workingDays(TODAY, 10)
  for (const date of days) {
    for (const emp of employees) {
      if (emp.status === 'Inactive') continue
      const id = `${emp.id}-${date}`
      if (emp.status === 'On Leave') {
        records.push({ id, employeeId: emp.id, date, checkIn: null, checkOut: null, status: 'On Leave' })
        continue
      }
      const roll = rand()
      if (roll < 0.04) {
        records.push({ id, employeeId: emp.id, date, checkIn: null, checkOut: null, status: 'Absent' })
      } else if (roll < 0.08) {
        const checkIn = 8 * 60 + 45 + Math.floor(rand() * 20)
        records.push({ id, employeeId: emp.id, date, checkIn: formatTime(checkIn), checkOut: formatTime(13 * 60 + Math.floor(rand() * 15)), status: 'Half Day' })
      } else if (roll < 0.18) {
        const checkIn = 9 * 60 + 16 + Math.floor(rand() * 40)
        records.push({ id, employeeId: emp.id, date, checkIn: formatTime(checkIn), checkOut: formatTime(checkIn + 8 * 60 + 30 + Math.floor(rand() * 30)), status: 'Late' })
      } else {
        const checkIn = 8 * 60 + 30 + Math.floor(rand() * 45)
        const checkOut = date === TODAY && rand() < 0.5 ? null : formatTime(checkIn + 8 * 60 + 30 + Math.floor(rand() * 60))
        records.push({ id, employeeId: emp.id, date, checkIn: formatTime(checkIn), checkOut, status: 'Present' })
      }
    }
  }
  return records
}

export function leaveDays(start: string, end: string) {
  const ms = new Date(`${end}T00:00:00Z`).getTime() - new Date(`${start}T00:00:00Z`).getTime()
  return Math.max(1, Math.round(ms / 86400000) + 1)
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
