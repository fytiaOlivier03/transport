import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: unknown; fieldErrors?: unknown } | null;
    if (typeof body?.message === 'string') {
      const details = body.fieldErrors;
      if (typeof details === 'object' && details !== null) {
        const messages = Object.values(details).filter((value): value is string => typeof value === 'string');
        if (messages.length) {
          return `${body.message} : ${messages.join('; ')}`;
        }
      }
      return body.message;
    }
    if (error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez votre connexion puis réessayez.';
    }
  }
  return fallback;
}
