import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ENV } from '../../../shared/env';
import {
  ApiResponse,
  AttendanceNoteDto,
  AttendancePayload,
  AttendanceStatusPayload,
  AttendanceTimePayload,
} from '../model/models';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  private readonly apiUrl = `${ENV.apiBaseUrl}/Attendance`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('jwt') ||
      localStorage.getItem('authToken');

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  bulkImportAttendance(attendance: AttendancePayload[]): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/bulk-import`, attendance, {
      headers: this.getHeaders(),
    });
  }

  getAttendanceByDateRange(
    from: string,
    to: string,
    departmentId: number | null = null,
    status: string = '',
    pageNumber: number = 1,
    pageSize: number = 10,
    route: string = '',
    employeeName: string | null = null,
    locationId: number | null = null,
    needsReview: boolean | null = null,
  ): Observable<any> {
    let params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('pageNumber', String(pageNumber))
      .set('pageSize', String(pageSize));

    if (departmentId !== null && departmentId !== undefined && departmentId > 0) {
      params = params.set('departmentId', String(departmentId));
    }

    if (status) {
      params = params.set('status', status);
    }

    if (route && route.trim() !== '') {
      params = params.set('route', route.trim());
    }

    if (employeeName !== null && employeeName !== undefined && String(employeeName).trim() !== '') {
      params = params.set('employeeName', String(employeeName).trim());
    }

    if (locationId !== null && locationId !== undefined && locationId > 0) {
      params = params.set('locationId', String(locationId));
    }

    if (needsReview !== null && needsReview !== undefined) {
      params = params.set('needsReview', String(needsReview));
    }

    return this.http.get<any>(`${this.apiUrl}/date-range`, {
      headers: this.getHeaders(),
      params,
    });
  }

  getAttendanceRoutes(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/routes`, {
      headers: this.getHeaders(),
    });
  }

  getAttendanceSummary(date: string, locationId: number | null = null): Observable<any> {
    let params = new HttpParams().set('date', date);

    if (locationId !== null && locationId !== undefined) {
      params = params.set('locationId', String(locationId));
    }

    return this.http.get<any>(`${this.apiUrl}/summary`, {
      headers: this.getHeaders(),
      params,
    });
  }

  getRawPunches(
    date: string,
    search: string = '',
    pageNumber: number = 1,
    pageSize: number = 10,
  ): Observable<any> {
    let params = new HttpParams()
      .set('pageNumber', String(pageNumber))
      .set('pageSize', String(pageSize));

    if (date && date.trim() !== '') {
      params = params.set('date', date);
    }

    if (search && search.trim() !== '') {
      params = params.set('search', search.trim());
    }

    return this.http.get<any>(`${this.apiUrl}/raw-punches`, {
      headers: this.getHeaders(),
      params,
    });
  }

  getLateSummary(
    from: string,
    to: string,
    employeeName?: string | null,
    deptId?: number | null,
    pageNumber: number = 1,
    pageSize: number = 10,
    locationId?: number | null,
  ): Observable<any> {
    let params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('pageNumber', String(pageNumber))
      .set('pageSize', String(pageSize));

    if (employeeName !== null && employeeName !== undefined && employeeName.trim() !== '') {
      params = params.set('employeeName', employeeName.trim());
    }

    if (deptId !== null && deptId !== undefined && deptId > 0) {
      params = params.set('departmentId', String(deptId));
    }

    if (locationId !== null && locationId !== undefined && locationId > 0) {
      params = params.set('locationId', String(locationId));
    }

    return this.http.get<any>(`${this.apiUrl}/late-summary`, {
      headers: this.getHeaders(),
      params,
    });
  }

  updateAttendanceTime(id: number, payload: AttendanceTimePayload): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/time`, payload, {
      headers: this.getHeaders(),
    });
  }

  updateAttendanceStatus(id: number, payload: AttendanceStatusPayload): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, payload, {
      headers: this.getHeaders(),
    });
  }

  markAttendanceAsReviewed(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/mark-as-reviewed`, null, {
      headers: this.getHeaders(),
    });
  }

  getAttendanceNotes(attendanceId: number): Observable<ApiResponse<AttendanceNoteDto[]>> {
    return this.http.get<ApiResponse<AttendanceNoteDto[]>>(`${this.apiUrl}/${attendanceId}/notes`, {
      headers: this.getHeaders(),
    });
  }
}
