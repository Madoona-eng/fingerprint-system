import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../Services/auth.service';

export const superAdminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const role = (authService.getUserRole() || '').trim().toLowerCase();
  if (role === 'superadmin') {
    return true;
  }

  return router.createUrlTree(['/dashboard/employees']);
};
