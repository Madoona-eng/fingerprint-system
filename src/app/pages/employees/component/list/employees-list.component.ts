import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SearchableSelectComponent } from '../../../../shared/components/searchable-select/searchable-select.component';
import { PaginationComponent } from '../../../../shared/pagination/pagination.component';
import { formatGraceDeadline } from '../../../../shared/utils/time-format.util';
import { Employee } from '../../model/models';
import { EmployeeAuditLogDialogComponent } from '../audit-log-dialog/employee-audit-log-dialog.component';

@Component({
  selector: 'app-employees-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatDialogModule,
    PaginationComponent,
    SearchableSelectComponent,
  ],
  templateUrl: './employees-list.component.html',
  styleUrls: ['./employees-list.component.css'],
})
export class EmployeesListComponent {
  @Input() employees: Employee[] = [];
  @Input() searchTerm = '';
  @Input() departmentId: number | null = null;
  @Input() locationOptions: Array<{ id: number; name: string }> = [];
  @Input() selectedLocationId: number | null = null;
  @Input() departmentOptions: Array<{ id: number; name: string }> = [];
  @Input() isLoading = false;
  @Input() pageNumber = 1;
  @Input() totalCount = 0;
  @Input() totalPages = 0;
  @Input() systemSettingsData: boolean | null = null;
  @Input() systemSettingsUpdating = false;
  @Input() isSuperAdmin = false;
  @Input() isDepartmentManager = false;

  confirmToggle = false;

  get shouldShowLocationSelector(): boolean {
    return this.isSuperAdmin && this.locationOptions.length > 1;
  }

  get shouldShowDepartmentSelector(): boolean {
    return !this.isDepartmentManager;
  }

  get shouldDisableDepartments(): boolean {
    return this.isSuperAdmin && this.selectedLocationId === null && this.shouldShowLocationSelector;
  }

  get shouldDisableEditAction(): boolean {
    return this.isSuperAdmin && this.selectedLocationId === null && this.shouldShowLocationSelector;
  }

  @Output() searchTermChange = new EventEmitter<string>();
  @Output() departmentIdChange = new EventEmitter<number | null>();
  @Output() selectedLocationIdChange = new EventEmitter<number | null>();
  @Output() search = new EventEmitter<void>();
  @Output() clear = new EventEmitter<void>();
  @Output() applyFilter = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();
  @Output() toggleSystemSettings = new EventEmitter<void>();
  @Output() editEmployee = new EventEmitter<Employee>();
  @Output() openDetails = new EventEmitter<Employee>();
  @Output() openNote = new EventEmitter<Employee>();
  @Output() deleteEmployee = new EventEmitter<Employee>();
  @Output() pageChange = new EventEmitter<number>();

  constructor(private dialog: MatDialog) {}

  onSearch(): void {
    this.search.emit();
  }

  formatGraceDeadline(scheduleIn?: string | null, graceTime?: string | null): string {
    return formatGraceDeadline(scheduleIn, graceTime);
  }

  onSearchTermChange(value: string): void {
    this.searchTerm = value;
    this.searchTermChange.emit(value);
  }

  onDepartmentChange(value: number | null): void {
    this.departmentId = value;
    this.departmentIdChange.emit(value);
  }

  onEditEmployee(employee: Employee): void {
    if (this.shouldDisableEditAction) {
      return;
    }
    this.editEmployee.emit(employee);
  }

  onLocationChange(value: number | null): void {
    this.selectedLocationId = value;
    this.selectedLocationIdChange.emit(value);
  }

  onToggleClick(): void {
    if (this.systemSettingsUpdating || this.systemSettingsData === null) {
      return;
    }
    this.toggleSystemSettings.emit();
  }

  openConfirm(): void {
    if (this.systemSettingsUpdating || this.systemSettingsData === null) {
      return;
    }
    this.confirmToggle = true;
  }

  confirmToggleYes(): void {
    this.toggleSystemSettings.emit();
    this.confirmToggle = false;
  }

  confirmToggleNo(): void {
    this.confirmToggle = false;
  }

  onClear(): void {
    this.clear.emit();
  }

  openAuditLog(emp: Employee): void {
    if (!this.isSuperAdmin || !emp?.id) {
      return;
    }

    this.dialog.open(EmployeeAuditLogDialogComponent, {
      width: '820px',
      maxWidth: '94vw',
      panelClass: 'audit-log-dialog',
      data: {
        employeeId: emp.id,
        employeeName: emp.name || emp.employeeCode,
        employeeCode: emp.employeeCode || '-',
      },
    });
  }

  trackByEmployee(index: number, employee: Employee): string | number {
    return employee.id || employee.employeeCode || index;
  }
}
