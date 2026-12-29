import { UserRole } from '../../shared/utils/role.util';

export interface LoginDto {
  userName: string;
  password: string;
}

export interface LoginResponseData {
  userName: string;
  role: string;
  token: string;
  accessTokenExpiresAt: string;
  locationId?: number | null;
  departmentId?: number | null;
}

export interface ApiResponse<T> {
  data: T;
  isSuccess: boolean;
  errorCode: string;
  message: string;
}

export interface RegisterDto {
  userName: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  locationId: number | null;
  departmentId: number | null;
}

export interface AccountUserItem {
  id: string;
  userName: string;
  role: string;
  locationId: number | null;
  locationName: string | null;
  departmentId: number | null;
  departmentName: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AccountUsersFilter {
  role?: string | null;
  locationId?: number | null;
  departmentId?: number | null;
  isActive?: boolean | null;
}
