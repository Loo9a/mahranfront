import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthUser, JwtResponse, LoginRequest, MessageResponse, SignupRequest } from '../models/auth.model';
import { API_BASE_URL } from './api-config';

export type LoginValue = LoginRequest;
export type RegisterValue = SignupRequest;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_BASE_URL}/api/auth`;
  private readonly tokenKey = 'token';
  private readonly userKey = 'currentUser';

  readonly token = signal<string | null>(this.getStoredToken());
  readonly currentUser = signal<AuthUser | null>(this.getStoredUser());
  readonly isLoggedIn = computed(() => !!this.token());

  readonly modalOpen = signal<boolean>(false);
  readonly modalTab = signal<'login' | 'signup'>('login');

  // Role permissions helpers
  hasRole(role: string): boolean {
    const roles = this.currentUser()?.roles ?? [];
    const cleanRole = role.toUpperCase();
    const withPrefix = cleanRole.startsWith('ROLE_') ? cleanRole : `ROLE_${cleanRole}`;
    const withoutPrefix = cleanRole.startsWith('ROLE_') ? cleanRole.substring(5) : cleanRole;
    return roles.some((r) => r.toUpperCase() === withPrefix || r.toUpperCase() === withoutPrefix);
  }

  readonly isAdmin = computed(() => this.hasRole('ROLE_ADMIN'));
  readonly isManager = computed(() => this.hasRole('ROLE_MANAGER'));
  readonly isSecretaire = computed(() => this.hasRole('ROLE_SECRETAIRE'));
  readonly isUserOnly = computed(() => !this.isAdmin() && !this.isManager() && !this.isSecretaire());

  // Domain access permissions
  readonly canManageClubs = computed(() => this.isAdmin() || this.isManager());
  readonly canDeleteClubs = computed(() => this.isAdmin());

  readonly canManageFormations = computed(() => this.isAdmin() || this.isManager());
  readonly canDeleteFormations = computed(() => this.isAdmin() || this.isManager());

  readonly canManageStudents = computed(() => this.isAdmin() || this.isSecretaire());
  readonly canDeleteStudents = computed(() => this.isAdmin() || this.isSecretaire());

  // Visual label & color theme for user's primary role
  readonly primaryRoleLabel = computed(() => {
    if (this.isAdmin()) return 'Administrateur';
    if (this.isManager()) return 'Responsable (Clubs & Formations)';
    if (this.isSecretaire()) return 'Secrétariat (Étudiants)';
    return 'Étudiant / Membre';
  });

  readonly primaryRoleBadge = computed(() => {
    if (this.isAdmin()) return 'ADMIN';
    if (this.isManager()) return 'MANAGER';
    if (this.isSecretaire()) return 'SECRÉTAIRE';
    return 'MEMBRE';
  });

  readonly primaryRoleClass = computed(() => {
    if (this.isAdmin()) return 'role-admin';
    if (this.isManager()) return 'role-manager';
    if (this.isSecretaire()) return 'role-secretaire';
    return 'role-user';
  });

  private getStoredToken(): string | null {
    try {
      return localStorage.getItem(this.tokenKey);
    } catch {
      return null;
    }
  }

  private getStoredUser(): AuthUser | null {
    try {
      const data = localStorage.getItem(this.userKey);
      return data ? (JSON.parse(data) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  login(credentials: LoginRequest): Observable<JwtResponse> {
    return this.http
      .post<JwtResponse>(`${this.endpoint}/signin`, credentials)
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  signup(data: SignupRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.endpoint}/signup`, data);
  }

  register(data: SignupRequest): Observable<MessageResponse> {
    return this.signup(data);
  }

  logout(): void {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    } catch {}
    this.token.set(null);
    this.currentUser.set(null);
  }

  openLogin(): void {
    this.modalTab.set('login');
    this.modalOpen.set(true);
  }

  openSignup(): void {
    this.modalTab.set('signup');
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  private handleAuthSuccess(res: JwtResponse): void {
    if (res?.token) {
      const user: AuthUser = {
        id: res.id,
        username: res.username,
        email: res.email,
        roles: res.roles ?? ['ROLE_USER'],
      };

      try {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.userKey, JSON.stringify(user));
      } catch {}

      this.token.set(res.token);
      this.currentUser.set(user);
      this.closeModal();
    }
  }
}
