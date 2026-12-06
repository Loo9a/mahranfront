import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club } from '../../../models/club.model';
import { Formation, FormationFormValue } from '../../../models/formation.model';
import { apiErrorMessage } from '../../../shared/api-error';
import { PaginationComponent } from '../../../shared/pagination/pagination.component';
import { ConfirmModalComponent } from '../../../shared/confirm-modal/confirm-modal.component';
import { ClubService } from '../../../services/club.service';
import { FormationService } from '../../../services/formation.service';
import { AuthService } from '../../../services/auth.service';
import { FormationFormComponent } from '../formation-form/formation-form.component';

@Component({
  selector: 'app-formations-page',
  standalone: true,
  imports: [CommonModule, FormsModule, FormationFormComponent, PaginationComponent, ConfirmModalComponent],
  templateUrl: './formations-page.component.html',
  styleUrl: './formations-page.component.css',
})
export class FormationsPageComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly formationService = inject(FormationService);
  private readonly clubService = inject(ClubService);
  @Output() countChanged = new EventEmitter<number>();

  formations: Formation[] = [];
  allFormations: Formation[] = [];
  clubs: Club[] = [];
  page = 0;
  pageSize = 10;
  total = 0;
  totalPages = 0;
  search = '';
  loading = false;
  formOpen = false;
  saving = false;
  editingFormation: Formation | null = null;
  deletingFormation: Formation | null = null;
  deleting = false;
  formError = '';
  notice = '';
  isError = false;

  ngOnInit(): void {
    this.loadClubs();
    this.loadAll();
    this.loadPage();
  }

  loadClubs(): void {
    this.clubService.getAll().subscribe({
      next: (response: any) => {
        this.clubs = Array.isArray(response) ? response : (response?.content ?? []);
      },
      error: () => {},
    });
  }

  get filteredFormations(): Formation[] {
    const query = this.search.trim().toLocaleLowerCase('fr');
    return query ? this.allFormations.filter(item => `${item.theme} ${item.club?.name ?? ''}`.toLocaleLowerCase('fr').includes(query)) : [];
  }
  get displayedFormations(): Formation[] {
    return this.search.trim()
      ? this.filteredFormations.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize)
      : this.formations;
  }
  get displayedTotal(): number { return this.search.trim() ? this.filteredFormations.length : this.total; }
  get today(): string { return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()); }

  loadAll(): void {
    this.formationService.getAll().subscribe({
      next: (response: any) => {
        this.allFormations = Array.isArray(response) ? response : (response?.content ?? []);
        this.countChanged.emit(this.allFormations.length);
      },
      error: () => {},
    });
  }
  loadPage(): void {
    this.loading = true;
    this.formationService.getPage(this.page, this.pageSize).subscribe({
      next: (response: any) => {
        const data = response?.content ?? response;
        this.formations = data?.data ?? (Array.isArray(data) ? data : []);
        this.total = data?.totalElements ?? this.formations.length;
        this.totalPages = data?.totalPages ?? 1;
        this.countChanged.emit(this.total);
        this.loading = false;
      },
      error: error => { this.loading = false; this.showError(error); },
    });
  }
  onSearch(): void { this.page = 0; }
  onPageSizeChange(): void { this.page = 0; if (!this.search.trim()) this.loadPage(); }
  changePage(page: number): void { this.page = page; if (!this.search.trim()) this.loadPage(); }
  openCreate(): void { this.loadClubs(); this.editingFormation = null; this.formError = ''; this.formOpen = true; }
  openEdit(formation: Formation): void { this.loadClubs(); this.editingFormation = formation; this.formError = ''; this.formOpen = true; }
  closeForm(): void { this.formOpen = false; this.formError = ''; }

  save(value: FormationFormValue): void {
    this.saving = true;
    const request = this.editingFormation
      ? this.formationService.update(this.editingFormation.id, value)
      : this.formationService.create(value);
    request.subscribe({
      next: () => { this.saving = false; this.closeForm(); this.showNotice(this.editingFormation ? 'La formation a été modifiée.' : 'La formation a été créée.'); this.loadAll(); this.loadPage(); },
      error: (error: HttpErrorResponse) => { this.saving = false; this.formError = apiErrorMessage(error); },
    });
  }

  delete(formation: Formation): void {
    this.deletingFormation = formation;
  }

  cancelDelete(): void {
    this.deletingFormation = null;
  }

  confirmDelete(): void {
    if (!this.deletingFormation) return;
    this.deleting = true;
    this.formationService.delete(this.deletingFormation.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deletingFormation = null;
        if (this.formations.length === 1 && this.page > 0) {
          this.page--;
        }
        this.showNotice('La formation a été supprimée.');
        this.loadAll();
        this.loadPage();
      },
      error: error => {
        this.deleting = false;
        this.deletingFormation = null;
        this.showError(error);
      },
    });
  }

  themeLabel(theme: string): string {
    if (theme === 'HTML_CSS') return 'HTML / CSS';
    if (theme === 'CPLUSPLUS') return 'C++';
    if (theme === 'CSHARP') return 'C#';
    return theme.charAt(0) + theme.slice(1).toLocaleLowerCase().replace('_', ' / ');
  }
  private showNotice(message: string): void { this.isError = false; this.notice = message; setTimeout(() => this.notice = '', 3500); }
  private showError(error: HttpErrorResponse): void { this.isError = true; this.notice = apiErrorMessage(error); setTimeout(() => this.notice = '', 5000); }
}
