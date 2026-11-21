import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PageData } from '../models/api-response.model';
import { Student, StudentFormValue } from '../models/student.model';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_BASE_URL}/students`;

  getAll(): Observable<ApiResponse<Student[]>> {
    return this.http.get<ApiResponse<Student[]>>(this.endpoint);
  }

  getPage(page: number, size: number): Observable<ApiResponse<PageData<Student>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageData<Student>>>(`${this.endpoint}/paginated`, { params });
  }

  create(value: StudentFormValue): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(`${this.endpoint}/create`, value);
  }

  update(id: number, value: StudentFormValue): Observable<ApiResponse<Student>> {
    return this.http.put<ApiResponse<Student>>(`${this.endpoint}/${id}`, value);
  }

  delete(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(`${this.endpoint}/${id}`);
  }
}
