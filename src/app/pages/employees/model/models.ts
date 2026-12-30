export interface EmployeePayload {
  employeeCode?: string;
  name: string;
  departmentId: number;
  locationId?: number;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  isChristian?: boolean;
  note?: string;
}

export interface UpdateEmployeePayload {
  name: string;
  departmentId: number;
  locationId?: number;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  isChristian?: boolean;
  note?: string;
}

export interface BulkImportEmployeePayload {
  employeeCode: string;
  name: string;
  departmentName: string;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  note?: string;
  isChristian?: boolean;
}

export interface BulkImportEmployeesRequest {
  employees: BulkImportEmployeePayload[];
  locationId: number;
}

export interface MissingEmployee {
  id: number;
  employeeCode: string;
  name: string;
}

export interface BulkDeleteResult {
  deletedCount: number;
  notFoundIds: number[];
}
// ============ Employee Core Models ============

export interface EmployeeNote {
  id: number;
  content: string;
  createdByUserName: string;
  createdAt: string;
  isActive: boolean;
}

export interface EmployeeAuditLog {
  id: number;
  fieldName: string;
  fieldLabel: string;
  oldValue: string | null;
  newValue: string | null;
  changedBy: string;
  changedAt: string;
}

export interface Employee {
  id?: number;
  employeeCode: string;
  name: string;
  departmentId?: number;
  departmentName?: string;
  locationId?: number;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  note?: string;
  isChristian?: boolean;
  notes?: EmployeeNote[];
  createdBy?: string;
  createdByUserName?: string;
  lastModifiedBy?: string;
  lastModifiedByUserName?: string;
  lastModifiedAt?: string;
}

// ============ Attendance ============

export interface AttendanceBasicRow {
  id: number;
  date: string;
  departmentName?: string | null;
  actualIn?: string | null;
  actualOut?: string | null;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  workedMinutes?: number | null;
  lateMinutes?: number | null;
  overtimeMinutes?: number | null;
  status: string;
  isManualOverride: boolean;
  notesCount?: number;
}

// ============ Shared API Wrappers ============

export interface ApiResponse<T> {
  data: T;
  isSuccess: boolean;
  errorCode: string;
  message: string;
}

export interface EmployeesPagedData {
  items: Employee[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface DeletedEmployee {
  id: number;
  employeeCode: string;
  name: string;
  departmentId: number;
  departmentName?: string | null;
  locationId: number;
  locationName?: string | null;
  scheduleIn: string;
  scheduleOut: string;
  graceTime: string;
  deletedAt?: string | null;
  deletedByUserName?: string | null;
}

export interface DeletedEmployeesPagedData {
  items: DeletedEmployee[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
