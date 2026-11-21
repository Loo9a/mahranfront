import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PageData } from '../models/api-response.model';
import { Formation, FormationFormValue } from '../models/formation.model';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class FormationService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_BASE_URL}/formations`;

  getAll(): Observable<ApiResponse<Formation[]>> {
    return this.http.get<ApiResponse<Formation[]>>(this.endpoint);
  }

  getPage(page: number, size: number): Observable<ApiResponse<PageData<Formation>>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('field', 'theme')
      .set('direction', 'ASC');

    return this.http.get<ApiResponse<PageData<Formation>>>(`${this.endpoint}/sortedAndPaginated`, { params });
  }

  create(value: FormationFormValue): Observable<ApiResponse<Formation>> {
    const form = new FormData();
    form.set('theme', value.theme);
    form.set('clubId', String(value.clubId));
    return this.http.post<ApiResponse<Formation>>(`${this.endpoint}/create`, form);
  }

  update(id: number, value: FormationFormValue): Observable<ApiResponse<Formation>> {
    return this.http.put<ApiResponse<Formation>>(`${this.endpoint}/${id}`, value);
  }

  delete(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.endpoint}/${id}`);
  }
}
