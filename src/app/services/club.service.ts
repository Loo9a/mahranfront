import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { Club, ClubFormValue } from '../models/club.model';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_BASE_URL}/clubs`;

  getAll(): Observable<ApiResponse<Club[]>> {
    return this.http.get<ApiResponse<Club[]>>(this.endpoint);
  }

  create(value: ClubFormValue): Observable<ApiResponse<Club>> {
    return this.http.post<ApiResponse<Club>>(`${this.endpoint}/create`, value);
  }

  update(id: number, value: ClubFormValue): Observable<ApiResponse<Club>> {
    return this.http.put<ApiResponse<Club>>(`${this.endpoint}?id=${id}`, value);
  }

  delete(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.endpoint}?id=${id}`);
  }
}
