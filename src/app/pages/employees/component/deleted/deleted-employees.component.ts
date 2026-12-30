import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { SearchableSelectComponent } from '../../../../shared/components/searchable-select/searchable-select.component';
import { PaginationComponent } from '../../../../shared/pagination/pagination.component';
import { exportToExcel } from '../../../../shared/utils/excel.util';
import { formatGraceDeadline } from '../../../../shared/utils/time-format.util';
import { DeletedEmployee } from '../../model/models';
import { EmployeesService } from '../../service/employees.service';

@Component({
  selector: 'app-deleted-employees',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, PaginationComponent, SearchableSelectComponent],
  templateUrl: './deleted-employees.component.html',
  styleUrls: ['./deleted-employees.component.css'],
})
export class DeletedEmployeesComponent implements OnInit {
  deletedEmployees: DeletedEmployee[] = [];
  locationOptions: Array<{ id: number; name: string }> = [];
  departmentOptions: Array<{ id: number; name: string }> = [];

  searchTerm = '';
  selectedLocationId: number | null = null;
  departmentId: number | null = null;

  pageNumber = 1;
  pageSize = 50;
  totalCount = 0;
  totalPages = 0;

  isLoading = false;
  isExporting = false;
  restoringId: number | null = null;
  confirmRestoreEmployee: DeletedEmployee | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(private employeesService: EmployeesService) {}

  ngOnInit(): void {
    this.loadLocations();
    this.loadDeletedEmployees();
  }

  loadLocations(): void {
    this.employeesService.getLocations().subscribe({
      next: (res) => {
        const list = res?.data?.items ?? res?.data ?? res ?? [];
        this.locationOptions = Array.isArray(list) ? list : [];
      },
      error: () => {
        this.locationOptions = [];
      },
    });
  }

  loadDepartments(locationId: number | null): void {
    this.employeesService.getDepartments(locationId).subscribe({
      next: (res) => {
        const list = res?.data?.items ?? res?.data ?? res ?? [];
        this.departmentOptions = Array.isArray(list) ? list : [];
      },
      error: () => {
        this.departmentOptions = [];
      },
    });
  }

  onLocationChange(value: number | null): void {
    this.selectedLocationId = value;
    this.departmentId = null;
    if (value === null || value === undefined) {
      this.departmentOptions = [];
      return;
    }
    this.loadDepartments(value);
  }

  loadDeletedEmployees(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeesService
      .getDeletedEmployees(
        this.searchTerm,
        this.pageNumber,
        this.pageSize,
        this.departmentId,
        this.selectedLocationId,
      )
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (!res?.isSuccess) {
            this.errorMessage = res?.message || 'تعذر تحميل قائمة الموظفين المحذوفين';
            this.deletedEmployees = [];
            this.totalCount = 0;
            this.totalPages = 0;
            return;
          }

          const data = res.data;
          this.deletedEmployees = data?.items ?? [];
          this.totalCount = data?.totalCount ?? 0;
          this.totalPages = data?.totalPages ?? 0;
          this.pageNumber = data?.pageNumber ?? this.pageNumber;
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err?.error?.message || 'حدث خطأ أثناء تحميل الموظفين المحذوفين';
        },
      });
  }

  onApplyFilter(): void {
    this.pageNumber = 1;
    this.loadDeletedEmployees();
  }

  onClearFilter(): void {
    this.searchTerm = '';
    this.selectedLocationId = null;
    this.departmentId = null;
    this.departmentOptions = [];
    this.pageNumber = 1;
    this.loadDeletedEmployees();
  }

  onPageChange(page: number): void {
    this.pageNumber = page;
    this.loadDeletedEmployees();
  }

  async onExportExcel(): Promise<void> {
    if (this.isExporting) return;

    this.isExporting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const exportPageSize = 1000;
    const allDeletedEmployees: DeletedEmployee[] = [];
    let page = 1;
    let totalPages = 1;

    try {
      while (page <= totalPages) {
        const res = await firstValueFrom(
          this.employeesService.getDeletedEmployees(
            this.searchTerm,
            page,
            exportPageSize,
            this.departmentId,
            this.selectedLocationId,
          ),
        );

        if (!res?.isSuccess) {
          this.errorMessage = res?.message || 'فشل تصدير ملف Excel';
          return;
        }

        const items = res.data?.items ?? [];
        totalPages = res.data?.totalPages || 1;
        allDeletedEmployees.push(...items);
        page++;
      }
    } catch (err: any) {
      console.error('Failed to fetch deleted employees for export', err);
      this.errorMessage = err?.error?.message || 'فشل تصدير ملف Excel';
      return;
    } finally {
      this.isExporting = false;
    }

    if (allDeletedEmployees.length === 0) {
      this.errorMessage = 'لا توجد بيانات موظفين محذوفين للتصدير';
      return;
    }

    const exportData = allDeletedEmployees.map((emp) => ({
      الكود: emp.employeeCode || '-',
      الاسم: emp.name || '-',
      الإدارة: emp.departmentName || '-',
      المكان: emp.locationName || '-',
      'ميعاد الحضور': this.formatTime(emp.scheduleIn),
      'فترة التأخير': this.formatGraceDeadline(emp.scheduleIn, emp.graceTime),
      'ميعاد الانصراف': this.formatTime(emp.scheduleOut),
      'تاريخ الحذف': this.formatDateTime(emp.deletedAt),
      'حُذف بواسطة': emp.deletedByUserName || '-',
    }));

    exportToExcel(exportData, 'الموظفون المحذوفون', 'الموظفون المحذوفون', [], undefined, [
      'ميعاد الحضور',
      'فترة التأخير',
      'ميعاد الانصراف',
    ]);
  }

  openRestoreConfirm(emp: DeletedEmployee): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.confirmRestoreEmployee = emp;
  }

  cancelRestore(): void {
    this.confirmRestoreEmployee = null;
  }

  confirmRestore(): void {
    const emp = this.confirmRestoreEmployee;
    if (!emp || this.restoringId !== null) return;

    this.restoringId = emp.id;
    this.errorMessage = '';
    this.successMessage = '';

    this.employeesService.restoreEmployee(emp.id).subscribe({
      next: (res) => {
        this.restoringId = null;
        this.confirmRestoreEmployee = null;

        if (!res?.isSuccess) {
          this.errorMessage = res?.message || 'تعذر استرجاع الموظف';
          return;
        }

        this.successMessage = res.message || `تم استرجاع الموظف ${emp.name} بنجاح`;
        this.loadDeletedEmployees();
      },
      error: (err) => {
        this.restoringId = null;
        this.confirmRestoreEmployee = null;
        this.errorMessage = err?.error?.message || 'حدث خطأ أثناء استرجاع الموظف';
      },
    });
  }

  formatTime(value?: string | null): string {
    if (!value) return '-';
    return String(value).slice(0, 5);
  }

  formatGraceDeadline(scheduleIn?: string | null, graceTime?: string | null): string {
    return formatGraceDeadline(scheduleIn, graceTime);
  }

  formatDateTime(value?: string | null): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('ar-EG', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
