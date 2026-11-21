import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { API_BASE_URL } from './api-config';

export interface LoginValue { username: string; password: string; }
export interface RegisterValue { username: string; email: string; password: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_BASE_URL}/auth`;
  private readonly key = 'token';

  readonly token = signal<string | null>(localStorage.getItem(this.key));
  readonly isLoggedIn = computed(() => !!this.token());

  login(value: LoginValue): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.endpoint}/login`, value)
      .pipe(tap((res) => this.save(res)));
  }

  register(value: RegisterValue): Observable<ApiResponse<any>> {
    return this.http
      .post<ApiResponse<any>>(`${this.endpoint}/register`, value)
      .pipe(tap((res) => this.save(res)));
  }

  logout(): void {
    localStorage.removeItem(this.key);
    this.token.set(null);
  }

  /** Cherche le token à la racine ou dans `data`, quel que soit son nom */
  private save(res: any): void {
    const src = res?.data ?? res;
    const t = src?.token ?? src?.accessToken ?? src?.jwt ?? res?.token;
    if (typeof t === 'string' && t) {
      localStorage.setItem(this.key, t);
      this.token.set(t);
    }
  }
}