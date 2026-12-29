import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { DepartmentItem, LocationItem } from '../../../pages/departments/model/models';
import { DepartmentsService } from '../../../pages/departments/service/departments.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SearchableSelectComponent } from '../../../shared/components/searchable-select/searchable-select.component';
import { exportToExcel } from '../../../shared/utils/excel.util';
import { getUserRoleLabel, USER_ROLE_OPTIONS } from '../../../shared/utils/role.util';
import { AccountUserItem } from '../../models/auth.models';
import { AuthService } from '../../Services/auth.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatTooltipModule,
    RouterLink,
    SearchableSelectComponent,
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
})
export class UsersComponent implements OnInit {
  users: AccountUserItem[] = [];
  locations: LocationItem[] = [];
  departments: DepartmentItem[] = [];

  selectedRole: string | null = null;
  selectedLocationId: number | null = null;
  selectedDepartmentId: number | null = null;
  selectedIsActive: boolean | null = null;

  isLoading = false;
  isLoadingDepartments = false;
  togglingUserId: string | null = null;

  errorMessage = '';

  readonly roleOptions = USER_ROLE_OPTIONS;

  private currentUserName: string | null = null;

  constructor(
    private authService: AuthService,
    private departmentsService: DepartmentsService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.currentUserName = this.authService.getUserName();
    this.loadLocations();
    this.loadUsers();
  }

  loadLocations(): void {
    this.departmentsService.getLocations().subscribe({
      next: (res: any) => {
        this.locations = res?.data || [];
      },
      error: () => {
        this.errorMessage = 'تعذر تحميل قائمة المواقع.';
      },
    });
  }

  onLocationFilterChange(): void {
    this.selectedDepartmentId = null;
    this.departments = [];

    if (!this.selectedLocationId) {
      return;
    }

    this.isLoadingDepartments = true;
    this.departmentsService.getDepartments(this.selectedLocationId).subscribe({
      next: (res: any) => {
        this.isLoadingDepartments = false;
        this.departments = res?.data || [];
      },
      error: () => {
        this.isLoadingDepartments = false;
        this.departments = [];
      },
    });
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .getUsers({
        role: this.selectedRole,
        locationId: this.selectedLocationId,
        departmentId: this.selectedDepartmentId,
        isActive: this.selectedIsActive,
      })
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (!res?.isSuccess) {
            this.users = [];
            this.errorMessage = res?.message || 'تعذر تحميل الحسابات.';
            return;
          }
          this.users = res.data || [];
        },
        error: (err) => {
          this.isLoading = false;
          this.users = [];
          this.errorMessage = err?.error?.message || 'حدث خطأ أثناء تحميل الحسابات.';
        },
      });
  }

  applyFilters(): void {
    this.loadUsers();
  }

  clearFilters(): void {
    this.selectedRole = null;
    this.selectedLocationId = null;
    this.selectedDepartmentId = null;
    this.selectedIsActive = null;
    this.departments = [];
    this.loadUsers();
  }

  exportUsersToExcel(): void {
    if (this.users.length === 0) {
      this.errorMessage = 'لا توجد حسابات للتصدير.';
      return;
    }

    const rows = this.users.map((user, index) => ({
      '#': index + 1,
      'اسم المستخدم': user.userName,
      الدور: this.getRoleLabel(user.role),
      الموقع: user.locationName || '—',
      الإدارة: user.departmentName || '—',
      الحالة: user.isActive ? 'مفعل' : 'معطل',
      'تاريخ الإنشاء': user.createdAt ? new Date(user.createdAt).toLocaleDateString('ar-EG') : '—',
    }));

    exportToExcel(rows, 'الحسابات', 'الحسابات');
  }

  onToggleActive(user: AccountUserItem): void {
    if (this.togglingUserId || this.isCurrentUser(user)) {
      return;
    }

    if (user.isActive) {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        width: '460px',
        maxWidth: '92vw',
        panelClass: 'custom-confirm-dialog',
        data: {
          message: `هل أنت متأكد من تعطيل حساب "${user.userName}"؟`,
          confirmText: 'تعطيل',
          cancelText: 'إلغاء',
        },
      });

      dialogRef.afterClosed().subscribe((confirmed: boolean) => {
        if (confirmed) {
          this.executeToggleActive(user);
        }
      });
      return;
    }

    this.executeToggleActive(user);
  }

  private executeToggleActive(user: AccountUserItem): void {
    this.togglingUserId = user.id;
    this.errorMessage = '';

    this.authService.toggleUserActive(user.id).subscribe({
      next: (res) => {
        this.togglingUserId = null;
        if (!res?.isSuccess) {
          this.errorMessage = res?.message || 'تعذر تحديث حالة الحساب.';
          return;
        }
        user.isActive = res.data;
      },
      error: (err) => {
        this.togglingUserId = null;
        this.errorMessage = err?.error?.message || 'حدث خطأ أثناء تحديث حالة الحساب.';
      },
    });
  }

  isCurrentUser(user: AccountUserItem): boolean {
    if (!this.currentUserName) {
      return false;
    }
    return user.userName.toLowerCase() === this.currentUserName.toLowerCase();
  }

  getRoleLabel(role: string): string {
    return getUserRoleLabel(role);
  }
}
