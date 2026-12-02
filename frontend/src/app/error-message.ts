import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: unknown } | null;
    if (typeof body?.message === 'string') {
      return body.message;
    }
    if (error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez votre connexion puis réessayez.';
    }
  }
  return fallback;
}
