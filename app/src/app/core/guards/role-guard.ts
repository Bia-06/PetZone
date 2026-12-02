import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { UserRole } from '../models/user.model';

export const roleGuard = (role: UserRole): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
  // Senha provisória: precisa criar a própria senha antes de usar o app
  if (auth.user()?.mustChangePassword) return router.createUrlTree(['/first-access']);
  return auth.role() === role ? true : router.createUrlTree([auth.homeRoute()]);
};
