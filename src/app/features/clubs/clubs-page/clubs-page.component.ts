import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club, ClubFormValue } from '../../../models/club.model';
import { Formation } from '../../../models/formation.model';
import { apiErrorMessage } from '../../../shared/api-error';
import { PaginationComponent } from '../../../shared/pagination/pagination.component';
import { ConfirmModalComponent } from '../../../shared/confirm-modal/confirm-modal.component';
import { ClubService } from '../../../services/club.service';
import { FormationService } from '../../../services/formation.service';
import { AuthService } from '../../../services/auth.service';
import { ClubFormComponent } from '../club-form/club-form.component';

@Component({
  selector: 'app-clubs-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ClubFormComponent, PaginationComponent, ConfirmModalComponent],
  templateUrl: './clubs-page.component.html',
  styleUrl: './clubs-page.component.css',
})
export class ClubsPageComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly clubService = inject(ClubService);
  private readonly formationService = inject(FormationService);
  @Output() countChanged = new EventEmitter<number>();

  clubs: Club[] = [];
  formations: Formation[] = [];
  page = 0;
  pageSize = 10;
  search = '';
  loading = false;
  formOpen = false;
  saving = false;
  editingClub: Club | null = null;
  deletingClub: Club | null = null;
  deleting = false;
  formError = '';
  notice = '';
  isError = false;

  ngOnInit(): void {
    this.loadClubs();
    this.formationService.getAll().subscribe({
      next: (response: any) => {
        this.formations = Array.isArray(response) ? response : (response?.content ?? []);
      },
      error: () => {},
    });
  }

  get filteredClubs(): Club[] {
    const query = this.search.trim().toLocaleLowerCase('fr');
    return query ? this.clubs.filter(club => `${club.name} ${club.description}`.toLocaleLowerCase('fr').includes(query)) : this.clubs;
  }
  get visibleClubs(): Club[] { return this.filteredClubs.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize); }
  get today(): string { return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()); }

  loadClubs(): void {
    this.loading = true;
    this.clubService.getAll().subscribe({
      next: (response: any) => {
        const list = Array.isArray(response) ? response : (response?.content ?? []);
        this.clubs = list;
        this.countChanged.emit(this.clubs.length);
        this.loading = false;
      },
      error: error => { this.loading = false; this.showError(error); },
    });
  }

  onSearch(): void { this.page = 0; }
  onPageSizeChange(): void { this.page = 0; }
  openCreate(): void { this.editingClub = null; this.formError = ''; this.formOpen = true; }
  openEdit(club: Club): void { this.editingClub = club; this.formError = ''; this.formOpen = true; }
  closeForm(): void { this.formOpen = false; this.formError = ''; }

  save(value: ClubFormValue): void {
    this.saving = true;
    const request = this.editingClub ? this.clubService.update(this.editingClub.id, value) : this.clubService.create(value);
    request.subscribe({
      next: (response: any) => {
        this.saving = false;
        if (response?.status === 'FAILED') {
          this.formError = response.message ?? 'Ce nom de club est déjà utilisé.';
          return;
        }
        this.closeForm();
        this.showNotice(this.editingClub ? 'Le club a été modifié.' : 'Le club a été créé.');
        this.loadClubs();
      },
      error: (error: HttpErrorResponse) => { this.saving = false; this.formError = apiErrorMessage(error); },
    });
  }

  delete(club: Club): void {
    this.deletingClub = club;
  }

  cancelDelete(): void {
    this.deletingClub = null;
  }

  confirmDelete(): void {
    if (!this.deletingClub) return;
    this.deleting = true;
    this.clubService.delete(this.deletingClub.id).subscribe({
      next: () => {
        this.deleting = false;
        this.deletingClub = null;
        this.showNotice('Le club et ses formations ont été supprimés.');
        this.loadClubs();
        this.formationService.getAll().subscribe({
          next: (response: any) => {
            this.formations = Array.isArray(response) ? response : (response?.content ?? []);
          },
          error: () => {},
        });
      },
      error: error => {
        this.deleting = false;
        this.deletingClub = null;
        this.showError(error);
      },
    });
  }

  initials(name: string): string { return name.split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase(); }
  countFormations(clubId: number): number { return this.formations.filter(formation => formation.club?.id === clubId).length; }
  private showNotice(message: string): void { this.isError = false; this.notice = message; setTimeout(() => this.notice = '', 3500); }
  private showError(error: HttpErrorResponse): void { this.isError = true; this.notice = apiErrorMessage(error); setTimeout(() => this.notice = '', 5000); }
}
