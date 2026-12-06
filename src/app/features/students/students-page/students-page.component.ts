import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club } from '../../../models/club.model';
import { Formation } from '../../../models/formation.model';
import { Student, StudentFormValue } from '../../../models/student.model';
import { apiErrorMessage } from '../../../shared/api-error';
import { PaginationComponent } from '../../../shared/pagination/pagination.component';
import { ConfirmModalComponent } from '../../../shared/confirm-modal/confirm-modal.component';
import { ClubService } from '../../../services/club.service';
import { FormationService } from '../../../services/formation.service';
import { StudentService } from '../../../services/student.service';
import { AuthService } from '../../../services/auth.service';
import { StudentFormComponent } from '../student-form/student-form.component';

@Component({
  selector: 'app-students-page',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, StudentFormComponent, ConfirmModalComponent],
  templateUrl: './students-page.component.html',
  styleUrl: './students-page.component.css',
})
export class StudentsPageComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly studentService = inject(StudentService);
  private readonly clubService = inject(ClubService);
  private readonly formationService = inject(FormationService);
  @Output() countChanged = new EventEmitter<number>();

  students: Student[] = [];
  allStudents: Student[] = [];
  clubs: Club[] = [];
  formations: Formation[] = [];
  page = 0;
  pageSize = 10;
  total = 0;
  search = '';
  loading = false;
  formOpen = false;
  saving = false;
  editingStudent: Student | null = null;
  deletingStudent: Student | null = null;
  deleting = false;
  formError = '';
  notice = '';
  isError = false;

  ngOnInit(): void {
    this.loadDependencies();
    this.loadAll();
    this.loadPage();
  }

  loadDependencies(): void {
    this.clubService.getAll().subscribe({
      next: (response: any) => {
        this.clubs = Array.isArray(response) ? response : (response?.content ?? []);
      },
      error: () => {},
    });
    this.formationService.getAll().subscribe({
      next: (response: any) => {
        this.formations = Array.isArray(response) ? response : (response?.content ?? []);
      },
      error: () => {},
    });
  }

  get filteredStudents(): Student[] {
    const query = this.search.trim().toLocaleLowerCase('fr');
    return query
      ? this.allStudents.filter(student => `${student.firstName} ${student.lastName} ${student.email} ${student.club?.name ?? ''} ${student.formation?.theme ?? ''}`.toLocaleLowerCase('fr').includes(query))
      : [];
  }
  get displayedStudents(): Student[] {
    return this.search.trim()
      ? this.filteredStudents.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize)
      : this.students;
  }
  get displayedTotal(): number { return this.search.trim() ? this.filteredStudents.length : this.total; }
  get today(): string { return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()); }

  loadAll(): void {
    this.studentService.getAll().subscribe({
      next: (response: any) => {
        this.allStudents = Array.isArray(response) ? response : (response?.content ?? []);
        this.countChanged.emit(this.allStudents.length);
      },
      error: () => {},
    });
  }
  loadPage(): void {
    this.loading = true;
    this.studentService.getPage(this.page, this.pageSize).subscribe({
      next: (response: any) => {
        const data = response?.content ?? response;
        this.students = data?.data ?? (Array.isArray(data) ? data : []);
        this.total = data?.totalElements ?? this.students.length;
        this.countChanged.emit(this.total);
        this.loading = false;
      },
      error: error => { this.loading = false; this.showError(error); },
    });
  }
  onSearch(): void { this.page = 0; }
  onPageSizeChange(): void { this.page = 0; if (!this.search.trim()) this.loadPage(); }
  changePage(page: number): void { this.page = page; if (!this.search.trim()) this.loadPage(); }
  openCreate(): void { this.loadDependencies(); this.editingStudent = null; this.formError = ''; this.formOpen = true; }
  openEdit(student: Student): void { this.loadDependencies(); this.editingStudent = student; this.formError = ''; this.formOpen = true; }
  closeForm(): void { this.formOpen = false; this.formError = ''; }

  save(value: StudentFormValue): void {
    this.saving = true;
    const request = this.editingStudent
      ? this.studentService.update(this.editingStudent.id, value)
      : this.studentService.create(value);
    request.subscribe({
      next: () => { this.saving = false; this.closeForm(); this.showNotice(this.editingStudent ? 'L’étudiant a été modifié.' : 'L’étudiant a été ajouté.'); this.loadAll(); this.loadPage(); },
      error: (error: HttpErrorResponse) => { this.saving = false; this.formError = apiErrorMessage(error); },
    });
  }

  delete(student: Student): void {
    this.deletingStudent = student;
  }

  cancelDelete(): void {
    this.deletingStudent = null;
  }

  confirmDelete(): void {
    if (!this.deletingStudent) return;
    this.deleting = true;
    this.studentService.delete(this.deletingStudent.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deletingStudent = null;
        if (this.students.length === 1 && this.page > 0) {
          this.page--;
        }
        this.showNotice('L’étudiant a été supprimé.');
        this.loadAll();
        this.loadPage();
      },
      error: error => {
        this.deleting = false;
        this.deletingStudent = null;
        this.showError(error);
      },
    });
  }

  initials(student: Student): string { return `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`.toUpperCase(); }
  themeLabel(theme: string): string {
    if (theme === 'HTML_CSS') return 'HTML / CSS';
    if (theme === 'CPLUSPLUS') return 'C++';
    if (theme === 'CSHARP') return 'C#';
    return theme.charAt(0) + theme.slice(1).toLocaleLowerCase().replace('_', ' / ');
  }
  private showNotice(message: string): void { this.isError = false; this.notice = message; setTimeout(() => this.notice = '', 3500); }
  private showError(error: HttpErrorResponse): void { this.isError = true; this.notice = apiErrorMessage(error); setTimeout(() => this.notice = '', 5000); }
}
