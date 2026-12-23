import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../auth/Services/auth.service';
import { exportToExcel } from '../../../shared/utils/excel.util';
import { DepartmentItem, LocationItem } from '../model/models';
import { DepartmentsService } from '../service/departments.service';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule],
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.css'],
})
export class DepartmentsComponent implements OnInit {
  isSuperAdmin = false;
  locations: LocationItem[] = [];
  departments: DepartmentItem[] = [];

  selectedLocationId: number | null = null;
  searchTerm = '';
  appliedSearchTerm = '';

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  showCreateModal = false;
  newDepartmentName = '';
  newDepartmentLocationId: number | null = null;
  isCreating = false;
  createErrorMessage = '';

  constructor(
    private departmentsService: DepartmentsService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.isSuperAdmin = (this.authService.getUserRole() || '').trim().toLowerCase() === 'superadmin';
    if (this.isSuperAdmin) {
      this.loadLocations();
    }
    this.loadDepartments();
  }

  get filteredDepartments(): DepartmentItem[] {
    const term = this.appliedSearchTerm.trim().toLowerCase();
    if (!term) {
      return this.departments;
    }
    return this.departments.filter((d) => d.name.toLowerCase().includes(term));
  }

  loadLocations(): void {
    this.departmentsService.getLocations().subscribe({
      next: (res: any) => {
        this.locations = res?.data || [];
      },
      error: (err) => {
        console.error('Failed to load locations:', err);
      },
    });
  }

  loadDepartments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.departmentsService.getDepartments(this.selectedLocationId).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res?.isSuccess === false) {
          this.errorMessage = res?.message || 'فشل تحميل الإدارات';
          this.departments = [];
          return;
        }
        this.departments = res?.data || [];
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || 'حدث خطأ أثناء تحميل الإدارات';
        this.departments = [];
      },
    });
  }

  applyFilters(): void {
    this.appliedSearchTerm = this.searchTerm;
    this.loadDepartments();
  }

  clearFilters(): void {
    this.selectedLocationId = null;
    this.searchTerm = '';
    this.appliedSearchTerm = '';
    this.loadDepartments();
  }

  exportDepartmentsToExcel(): void {
    if (this.filteredDepartments.length === 0) {
      this.errorMessage = 'لا توجد إدارات للتصدير';
      return;
    }

    const rows = this.filteredDepartments.map((dep, index) =>
      this.isSuperAdmin
        ? {
            '#': index + 1,
            'اسم الإدارة': dep.name,
            الموقع: dep.locationName,
          }
        : {
            '#': index + 1,
            'اسم الإدارة': dep.name,
          },
    );

    exportToExcel(rows, 'الإدارات', 'الإدارات');
  }

  openCreateModal(): void {
    if (!this.isSuperAdmin) return;
    this.newDepartmentName = '';
    this.newDepartmentLocationId =
      this.selectedLocationId ?? (this.locations.length > 0 ? this.locations[0].id : null);
    this.createErrorMessage = '';
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    if (this.isCreating) return;
    this.showCreateModal = false;
  }

  submitCreateDepartment(): void {
    if (!this.isSuperAdmin) return;
    const trimmedName = this.newDepartmentName.trim();
    if (!trimmedName) {
      this.createErrorMessage = 'يُرجى إدخال اسم الإدارة';
      return;
    }
    if (this.newDepartmentLocationId === null || this.newDepartmentLocationId === undefined) {
      this.createErrorMessage = 'يُرجى اختيار الموقع';
      return;
    }

    this.isCreating = true;
    this.createErrorMessage = '';
    this.successMessage = '';

    this.departmentsService
      .createDepartment({
        name: trimmedName,
        locationId: this.newDepartmentLocationId,
      })
      .subscribe({
        next: (res: any) => {
          this.isCreating = false;
          if (res?.isSuccess === false) {
            this.createErrorMessage = this.translateError(res?.message);
            return;
          }
          this.showCreateModal = false;
          this.successMessage = `تمت إضافة الإدارة "${trimmedName}" بنجاح`;
          this.selectedLocationId = this.newDepartmentLocationId;
          this.loadDepartments();
        },
        error: (err) => {
          this.isCreating = false;
          this.createErrorMessage = this.translateError(
            err?.error?.message || err?.message || 'فشل إضافة الإدارة',
          );
        },
      });
  }

  private translateError(message: string): string {
    if (!message) return 'حدث خطأ أثناء إضافة الإدارة';
    if (message.includes('already exists in this location')) {
      return 'هذه الإدارة موجودة بالفعل في هذا الموقع';
    }
    if (message.includes('LocationId is required')) {
      return 'يُرجى اختيار الموقع';
    }
    if (message.includes('Invalid LocationId')) {
      return 'الموقع المختار غير صالح';
    }
    return message;
  }
}
