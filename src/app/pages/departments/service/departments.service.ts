import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ENV } from '../../../shared/env';
import { CreateDepartmentPayload } from '../model/models';

@Injectable({
  providedIn: 'root',
})
export class DepartmentsService {
  private readonly apiUrl = `${ENV.apiBaseUrl}/Departments`;
  private readonly locationsUrl = `${ENV.apiBaseUrl}/Locations`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('jwt') ||
      localStorage.getItem('authToken');

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  getDepartments(locationId?: number | null): Observable<any> {
    let params = new HttpParams();
    if (locationId !== null && locationId !== undefined) {
      params = params.set('locationId', String(locationId));
    }

    return this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders(),
      params,
    });
  }

  getLocations(): Observable<any> {
    return this.http.get<any>(this.locationsUrl, {
      headers: this.getHeaders(),
    });
  }

  createDepartment(payload: CreateDepartmentPayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload, {
      headers: this.getHeaders(),
    });
  }
}
