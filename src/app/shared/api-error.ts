import { HttpErrorResponse } from '@angular/common/http';

export function apiErrorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Impossible de joindre l’API. Vérifiez le serveur sur le port 8082.';
  if (error.status === 401) {
    if (error.error?.message) return error.error.message;
    return 'Identifiants incorrects (nom d’utilisateur ou mot de passe invalide).';
  }
  if (error.status === 403) {
    if (error.error?.message) return error.error.message;
    return 'Accès refusé.';
  }
  if (error.status === 409) {
    if (error.error?.message) return error.error.message;
    return 'Cette adresse e-mail ou ce nom d’utilisateur est déjà utilisé.';
  }

  const body = error.error;
  if (typeof body === 'string') return body;
  if (body?.message) return body.message;
  if (body?.detail) return body.detail;
  if (Array.isArray(body?.errors) && body.errors.length > 0) {
    return body.errors.map((e: any) => e.defaultMessage || e.message || String(e)).join(' · ');
  }
  if (body && typeof body === 'object') {
    const values = Object.values(body).filter(v => typeof v === 'string');
    if (values.length > 0) return values.join(' · ');
  }
  return 'Une erreur est survenue. Réessayez.';
}
