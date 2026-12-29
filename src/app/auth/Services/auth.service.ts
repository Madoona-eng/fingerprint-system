import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ENV } from '../../shared/env';

// تعريف الـ Interfaces في نفس الملف أو يمكنك نقلها لملف منفصل لاحقاً
export interface LoginDto {
  userName: string;
  password: string;
}

export interface RegisterDto {
  userName: string;
  password: string;
  confirmPassword: string;
  role: 'SuperAdmin' | 'LocationAdmin' | 'DepartmentManager';
  locationId: number | null;
  departmentId: number | null;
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

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // الرابط الخاص بالـ API الموضح في الصور السابقة
  private apiUrl = `${ENV.apiBaseUrl}/Account/login`;
  private registerUrl = `${ENV.apiBaseUrl}/Account/register`;

  constructor(private http: HttpClient) { }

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
    const token = this.getToken();
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return this.http.post<ApiResponse<boolean>>(this.registerUrl, payload, { headers });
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