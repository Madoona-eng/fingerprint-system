import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { EmployeeAuditLog } from '../../model/models';
import { EmployeesService } from '../../service/employees.service';

export interface EmployeeAuditLogDialogData {
  employeeId: number;
  employeeName: string;
  employeeCode: string;
}

@Component({
  selector: 'app-employee-audit-log-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './employee-audit-log-dialog.component.html',
  styleUrls: ['./employee-audit-log-dialog.component.css'],
})
export class EmployeeAuditLogDialogComponent implements OnInit {
  logs: EmployeeAuditLog[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    public dialogRef: MatDialogRef<EmployeeAuditLogDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EmployeeAuditLogDialogData,
    private employeesService: EmployeesService,
  ) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeesService.getEmployeeAuditLogs(this.data.employeeId).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (!res?.isSuccess) {
          this.errorMessage = res?.message || 'تعذر تحميل سجل التغييرات.';
          this.logs = [];
          return;
        }
        this.logs = res.data || [];
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || 'حدث خطأ أثناء تحميل سجل التغييرات.';
        this.logs = [];
      },
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
