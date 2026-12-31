import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.getToken()) {
    return router.createUrlTree(['/']);
  }

  const currentUser = authService.currentUser();
  if (currentUser) {
    return currentUser.role === 'admin' ? true : router.createUrlTree(['/']);
  }

  return authService.getMe().pipe(
    map((user) => (user.role === 'admin' ? true : router.createUrlTree(['/']))),
    catchError(() => of(router.createUrlTree(['/'])))
  );
};
