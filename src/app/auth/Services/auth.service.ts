import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ENV } from '../../shared/env';
import {
  AccountUserItem,
  AccountUsersFilter,
  ApiResponse,
  LoginDto,
  LoginResponseData,
  RegisterDto,
} from '../models/auth.models';

export * from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // الرابط الخاص بالـ API الموضح في الصور السابقة
  private apiUrl = `${ENV.apiBaseUrl}/Account/login`;
  private registerUrl = `${ENV.apiBaseUrl}/Account/register`;
  private usersUrl = `${ENV.apiBaseUrl}/Account/users`;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  // ميثود إرسال طلب تسجيل الدخول
  login(credentials: LoginDto): Observable<ApiResponse<LoginResponseData>> {
    return this.http.post<ApiResponse<LoginResponseData>>(this.apiUrl, credentials).pipe(
      tap(response => {
        if (response.isSuccess && response.data) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('expiresAt', response.data.accessTokenExpiresAt);
        }
      })
    );
  }

  register(payload: RegisterDto): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(this.registerUrl, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  getUsers(filters: AccountUsersFilter = {}): Observable<ApiResponse<AccountUserItem[]>> {
    let params = new HttpParams();
    if (filters.role) {
      params = params.set('role', filters.role);
    }
    if (filters.locationId !== null && filters.locationId !== undefined) {
      params = params.set('locationId', String(filters.locationId));
    }
    if (filters.departmentId !== null && filters.departmentId !== undefined) {
      params = params.set('departmentId', String(filters.departmentId));
    }
    if (filters.isActive !== null && filters.isActive !== undefined) {
      params = params.set('isActive', String(filters.isActive));
    }

    return this.http.get<ApiResponse<AccountUserItem[]>>(this.usersUrl, {
      headers: this.getAuthHeaders(),
      params,
    });
  }

  toggleUserActive(userId: string): Observable<ApiResponse<boolean>> {
    return this.http.patch<ApiResponse<boolean>>(
      `${this.usersUrl}/${encodeURIComponent(userId)}/toggle-active`,
      {},
      { headers: this.getAuthHeaders() },
    );
  }

  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  // ميثود للتحقق من أن المستخدم مسجل دخول حالياً
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // ميثود لجلب صلاحية المستخدم الحالية من التوكن مباشرة
  getUserRole(): string | null {
    return this.extractRoleFromToken(this.getToken());
  }

  getUserLocationId(): number | null {
    return this.extractNumericClaimFromToken(this.getToken(), ['LocationId', 'locationId']);
  }

  getUserDepartmentId(): number | null {
    return this.extractNumericClaimFromToken(this.getToken(), ['DepartmentId', 'departmentId']);
  }

  isSuperAdmin(): boolean {
    return (this.getUserRole() || '').toLowerCase() === 'superadmin';
  }

  isLocationAdmin(): boolean {
    return (this.getUserRole() || '').toLowerCase() === 'locationadmin';
  }

  isDepartmentManager(): boolean {
    return (this.getUserRole() || '').toLowerCase() === 'departmentmanager';
  }

  getUserName(): string | null {
    return this.extractUserNameFromToken(this.getToken());
  }

  private extractRoleFromToken(token: string | null): string | null {
    const decodedPayload = this.decodeTokenPayload(token);

    if (!decodedPayload) {
      return null;
    }

    const role = decodedPayload?.role ?? decodedPayload?.Role;

    if (typeof role === 'string' && role.trim()) {
      return role.trim();
    }

    const roleClaimKey = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
    const roleFromClaim = decodedPayload?.[roleClaimKey];

    if (typeof roleFromClaim === 'string' && roleFromClaim.trim()) {
      return roleFromClaim.trim();
    }

    return null;
  }

  private extractUserNameFromToken(token: string | null): string | null {
    const decodedPayload = this.decodeTokenPayload(token);

    if (!decodedPayload) {
      return null;
    }

    const nameClaimKey = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';
    const userName =
      decodedPayload?.[nameClaimKey] ??
      decodedPayload?.unique_name ??
      decodedPayload?.name;

    return typeof userName === 'string' && userName.trim() ? userName.trim() : null;
  }

  private extractNumericClaimFromToken(token: string | null, keys: string[]): number | null {
    const decodedPayload = this.decodeTokenPayload(token);

    if (!decodedPayload) {
      return null;
    }

    for (const key of keys) {
      const value = Number(decodedPayload?.[key]);
      if (Number.isFinite(value) && value > 0) {
        return value;
      }
    }

    return null;
  }

  private decodeTokenPayload(token: string | null): any | null {
    if (!token) {
      return null;
    }

    const parts = token.split('.');

    if (parts.length < 2) {
      return null;
    }

    try {
      const payload = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      const normalized = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
      return JSON.parse(atob(normalized));
    } catch {
      return null;
    }
  }

  // ميثود تسجيل الخروج
  logout(): void {
    localStorage.clear();
  }
}