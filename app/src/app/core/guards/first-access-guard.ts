import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

/** Tela de primeiro acesso: só para quem entrou com a senha provisória */
export const firstAccessGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
  return auth.user()?.mustChangePassword ? true : router.createUrlTree([auth.homeRoute()]);
};
