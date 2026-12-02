import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { catchError, map, of, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.token) {
    return router.parseUrl('/login');
  }

  return auth.currentUser().pipe(
    map((user) => {
      auth.user.set(user);
      const roles = route.data['roles'] as string[] | undefined;
      return !roles || roles.some((role) => user.roles.includes(role))
        ? true
        : router.parseUrl('/dashboard');
    }),
    catchError((error: unknown) => {
      if (typeof error === 'object' && error !== null && 'status' in error && error.status === 401) {
        auth.clear();
        return of(router.parseUrl('/login'));
      }
      return throwError(() => error);
    }),
  );
};
