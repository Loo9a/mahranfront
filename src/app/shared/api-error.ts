import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Impossible de joindre l’API. Vérifiez le serveur sur le port 8082.';
  if (error.status === 409) return 'Cette adresse e-mail ou ce nom est déjà utilisé.';
  const body = error.error;
  if (typeof body === 'string') return body;
  if (body?.message) return body.message;
  if (body?.detail) return body.detail;
  if (body && typeof body === 'object') return Object.values(body).join(' · ');
  return 'Une erreur est survenue. Réessayez.';
}
