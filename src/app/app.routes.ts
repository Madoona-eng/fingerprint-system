import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';

import { AuthService } from './auth/Services/auth.service';

import { LoginComponent } from '../app/auth/Components/login/login.component';
import { superAdminGuard } from './auth/guards/super-admin.guard';
import { AttendanceComponent } from './pages/attendance/component/attendance.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { EmployeeDetailsComponent } from './pages/employees/component/details/employee-details.component';
import { EmployeeEditComponent } from './pages/employees/component/edit/employee-edit.component';
import { EmployeesComponent } from './pages/employees/component/employees.component';
import { EmployeeFormComponent } from './pages/employees/component/form/employee-form.component';
import { FingerprintSheetComponent } from './pages/fingerprint-sheet/component/fingerprint-sheet.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },

  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      {
        path: 'employees',
        children: [
          {
            path: '',
            component: EmployeesComponent,
          },
          {
            path: 'add',
            component: EmployeeFormComponent,
            canActivate: [superAdminGuard],
          },
          {
            path: 'edit/:id',
            component: EmployeeEditComponent,
            canActivate: [superAdminGuard],
          },
          {
            path: 'details/:id',
            component: EmployeeDetailsComponent,
          },
        ],
      },
      {
        path: 'attendance',
        component: AttendanceComponent,
      },
      {
        path: 'late-summary',
        loadComponent: () =>
          import('./pages/attendance/component/late-summary/late-summary.component').then(
            (m) => m.LateSummaryComponent,
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./pages/reports/component/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'fingerprint-sheet',
        component: FingerprintSheetComponent,
        canActivate: [superAdminGuard],
      },
      {
        path: 'departments',
        loadComponent: () =>
          import('./pages/departments/component/departments.component').then(
            (m) => m.DepartmentsComponent,
          ),
        canActivate: [
          () => {
            const authService = inject(AuthService);
            return authService.isDepartmentManager()
              ? inject(Router).createUrlTree(['/dashboard/employees'])
              : true;
          },
        ],
      },
      {
        path: 'deleted-employees',
        loadComponent: () =>
          import('./pages/employees/component/deleted/deleted-employees.component').then(
            (m) => m.DeletedEmployeesComponent,
          ),
        canActivate: [superAdminGuard],
      },
      {
        path: 'create-account',
        loadComponent: () =>
          import('./auth/Components/create-account/create-account.component').then(
            (m) => m.CreateAccountComponent,
          ),
        canActivate: [superAdminGuard],
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./auth/Components/users/users.component').then(
            (m) => m.UsersComponent,
          ),
        canActivate: [superAdminGuard],
      },
      {
        path: '',
        redirectTo: 'employees',
        pathMatch: 'full',
      },
    ],
  },

  {
    path: 'home',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
