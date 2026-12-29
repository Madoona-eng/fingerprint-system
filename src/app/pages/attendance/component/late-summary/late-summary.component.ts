import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../../auth/Services/auth.service';
import { PaginationComponent } from '../../../../shared/pagination/pagination.component';
import { exportToExcel } from '../../../../shared/utils/excel.util';
import { EmployeesService } from '../../../employees/service/employees.service';
import { EmployeeLateSummaryRow } from '../../model/models';
import { AttendanceService } from '../../service/attendance.service';

@Component({
  selector: 'app-late-summary',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, MatIconModule, MatButtonModule],
  templateUrl: './late-summary.component.html',
  styleUrls: ['./late-summary.component.css'],
})
export class LateSummaryComponent implements OnInit {
  fromDate = '';
  toDate = '';
  fromDateDisplay = '';
  toDateDisplay = '';
  employeeSearch = '';
  selectedLocationId: number | null = null;
  departmentId: number | null = null;

  rows: EmployeeLateSummaryRow[] = [];
  hasSearched = false;
  pageNumber = 1;
  pageSize = 50;
  totalCount = 0;
  totalPages = 0;

  errorMessage = '';
  isLoading = false;

  isSuperAdmin = false;
  isDepartmentManager = false;
  locations: { id: number; name: string }[] = [];
  departmentOptions: { id: number; name: string }[] = [];

  constructor(
    private attendanceService: AttendanceService,
    private employeesService: EmployeesService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.isSuperAdmin = this.authService.isSuperAdmin();
    this.isDepartmentManager = this.authService.isDepartmentManager();

    this.setTodayDateRange();

    if (this.isSuperAdmin) {
      this.loadLocations();
    } else if (this.isDepartmentManager) {
      this.departmentId = this.authService.getUserDepartmentId();
    } else {
      this.loadDepartments(null);
    }
  }

  onDateInputChange(value: string, field: 'from' | 'to'): void {
    const digits = String(value || '')
      .replace(/\D/g, '')
      .slice(0, 8);

    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    const apiDate = this.displayDateToApi(formatted);

    if (field === 'from') {
      this.fromDateDisplay = formatted;
      this.fromDate = apiDate;
    } else {
      this.toDateDisplay = formatted;
      this.toDate = apiDate;
    }
  }

  openNativeDatePicker(input: HTMLInputElement): void {
    if (typeof input.showPicker === 'function') {
      input.showPicker();
      return;
    }
    input.click();
  }

  onNativeDatePicked(event: Event, field: 'from' | 'to'): void {
    const apiDate = (event.target as HTMLInputElement)?.value || '';
    if (!apiDate) return;

    const displayValue = this.apiDateToDisplay(apiDate);
    if (field === 'from') {
      this.fromDate = apiDate;
      this.fromDateDisplay = displayValue;
    } else {
      this.toDate = apiDate;
      this.toDateDisplay = displayValue;
    }
  }

  onLocationChange(locationId: number | null): void {
    this.selectedLocationId = locationId;
    this.departmentId = null;
    this.pageNumber = 1;
    this.loadDepartments(locationId);
  }

  applyFilter(): void {
    this.pageNumber = 1;
    this.loadLateSummary();
  }

  clearFilter(): void {
    this.setTodayDateRange();
    this.selectedLocationId = null;
    this.employeeSearch = '';
    this.departmentId = this.isDepartmentManager ? this.authService.getUserDepartmentId() : null;
    this.pageNumber = 1;
    this.totalCount = 0;
    this.totalPages = 0;
    this.hasSearched = false;
    this.rows = [];
    this.errorMessage = '';

    if (this.isSuperAdmin) {
      this.departmentOptions = [];
    } else if (!this.isDepartmentManager) {
      this.loadDepartments(null);
    }
  }

  onPageChange(page: number): void {
    this.pageNumber = page;
    this.loadLateSummary();
  }

  async loadLateSummary(): Promise<void> {
    const fromApiDate = this.displayDateToApi(this.fromDateDisplay);
    const toApiDate = this.displayDateToApi(this.toDateDisplay);

    if (!fromApiDate || !toApiDate) {
      this.errorMessage = 'من فضلك اكتب التاريخ بطريقة صحيحة مثل: 31/03/2026';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.fromDate = fromApiDate;
    this.toDate = toApiDate;
    this.fromDateDisplay = this.apiDateToDisplay(fromApiDate);
    this.toDateDisplay = this.apiDateToDisplay(toApiDate);

    try {
      const response = await firstValueFrom(
        this.attendanceService.getLateSummary(
          this.fromDate,
          this.toDate,
          this.employeeSearch.trim() || null,
          this.departmentId,
          this.pageNumber,
          this.pageSize,
          this.selectedLocationId,
        ),
      );

      const data = response?.data ?? response;

      if (Array.isArray(data?.items)) {
        this.rows = data.items;
        this.pageNumber = data.pageNumber || this.pageNumber;
        this.pageSize = data.pageSize || this.pageSize;
        this.totalCount = data.totalCount || 0;
        this.totalPages = data.totalPages || 0;
      } else if (Array.isArray(data)) {
        this.rows = data;
        this.pageNumber = 1;
        this.totalCount = data.length;
        this.totalPages = 1;
      } else {
        this.rows = [];
        this.totalCount = 0;
        this.totalPages = 0;
      }

      this.hasSearched = true;
    } catch (err: any) {
      this.errorMessage = err?.error?.message || err?.message || 'حدث خطأ أثناء جلب ملخص التأخير';
      this.hasSearched = false;
      this.rows = [];
    } finally {
      this.isLoading = false;
    }
  }

  async exportToExcelFile(): Promise<void> {
    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'من فضلك حدد نطاق تاريخ لملخص التأخير';
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    const perPage = 1000;
    let page = 1;
    let totalPages = 1;
    const allRows: EmployeeLateSummaryRow[] = [];

    try {
      while (page <= totalPages) {
        const resp: any = await firstValueFrom(
          this.attendanceService.getLateSummary(
            this.fromDate,
            this.toDate,
            this.employeeSearch.trim() || null,
            this.departmentId,
            page,
            perPage,
            this.selectedLocationId,
          ),
        );

        const data = resp?.data || resp;
        let items: EmployeeLateSummaryRow[] = [];

        if (Array.isArray(data?.items)) {
          items = data.items;
          totalPages = data.totalPages || 1;
        } else if (Array.isArray(data)) {
          items = data;
          totalPages = 1;
        } else {
          items = [];
          totalPages = 0;
        }

        allRows.push(...items);
        page++;
      }

      if (allRows.length === 0) {
        this.errorMessage = 'لا توجد بيانات لملخص التأخير للتصدير';
        return;
      }

      const exportData = allRows.map((row) => ({
        كود_الموظف: row.employeeCode || '-',
        اسم_الموظف: row.employeeName || '-',
        الإدارة: row.departmentName || '-',
        'من تاريخ': row.from || '-',
        'إلى تاريخ': row.to || '-',
        'إجمالي دقائق التأخير': row.totalLateMinutes || 0,
      }));

      exportToExcel(exportData, `ملخص-التأخير-${this.fromDate}-إلى-${this.toDate}`, 'ملخص التأخير');
    } catch (err) {
      console.error('Failed exporting late summary', err);
      this.errorMessage = 'فشل تصدير ملف Excel';
    } finally {
      this.isLoading = false;
    }
  }

  private loadLocations(): void {
    this.employeesService.getLocations().subscribe({
      next: (response: any) => {
        this.locations = response?.data || [];
      },
      error: () => {
        this.locations = [];
      },
    });
  }

  private loadDepartments(locationId: number | null): void {
    if (this.isSuperAdmin && locationId === null) {
      this.departmentOptions = [];
      return;
    }

    this.employeesService.getDepartments(locationId).subscribe({
      next: (response: any) => {
        this.departmentOptions = response?.data || [];
      },
      error: () => {
        this.departmentOptions = [];
      },
    });
  }

  private setTodayDateRange(): void {
    const today = new Date();
    const api = this.formatDateToApi(today);
    const display = this.apiDateToDisplay(api);
    this.fromDate = api;
    this.toDate = api;
    this.fromDateDisplay = display;
    this.toDateDisplay = display;
  }

  private formatDateToApi(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private apiDateToDisplay(apiDate: string): string {
    if (!apiDate || !/^\d{4}-\d{2}-\d{2}$/.test(apiDate)) return '';
    const [year, month, day] = apiDate.split('-');
    return `${day}/${month}/${year}`;
  }

  private displayDateToApi(displayDate: string): string {
    const text = String(displayDate || '').trim();
    if (!text) return '';

    const match = text.replace(/[.\-]/g, '/').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return '';

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return '';
    }

    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
}
