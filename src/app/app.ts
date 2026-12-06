import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ClubsPageComponent } from './features/clubs/clubs-page/clubs-page.component';
import { FormationsPageComponent } from './features/formations/formations-page/formations-page.component';
import { StudentsPageComponent } from './features/students/students-page/students-page.component';
import { AuthModalComponent } from './features/auth/auth-modal/auth-modal.component';
import { FormationService } from './services/formation.service';
import { StudentService } from './services/student.service';
import { ClubService } from './services/club.service';
import { AuthService } from './services/auth.service';

type ManagementPage = 'clubs' | 'formations' | 'students';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    ClubsPageComponent,
    FormationsPageComponent,
    StudentsPageComponent,
    AuthModalComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly formationService = inject(FormationService);
  private readonly studentService = inject(StudentService);
  private readonly clubService = inject(ClubService);

  page: ManagementPage = 'clubs';
  clubCount = 0;
  formationCount = 0;
  studentCount = 0;
  collapsed = false;
  menuOpen = false;
  dark = this.getInitialTheme();

  private getInitialTheme(): boolean {
    try {
      return localStorage.getItem('theme') === 'dark';
    } catch {
      return false;
    }
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.loadCounts();
    }
  }

  loadCounts(): void {
    this.clubService.getAll().subscribe({
      next: (response: any) => {
        const list = Array.isArray(response) ? response : (response?.content ?? []);
        this.clubCount = list.length;
      },
      error: () => {},
    });
    this.formationService.getAll().subscribe({
      next: (response: any) => {
        const list = Array.isArray(response) ? response : (response?.content ?? []);
        this.formationCount = list.length;
      },
      error: () => {},
    });
    this.studentService.getAll().subscribe({
      next: (response: any) => {
        const list = Array.isArray(response) ? response : (response?.content ?? []);
        this.studentCount = list.length;
      },
      error: () => {},
    });
  }

  selectPage(page: ManagementPage): void {
    this.page = page;
    this.menuOpen = false;
  }

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  toggleMobileMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  toggleDark(): void {
    this.dark = !this.dark;
    try {
      localStorage.setItem('theme', this.dark ? 'dark' : 'light');
    } catch {}
  }

  openLogin(): void {
    this.authService.openLogin();
  }

  openSignup(): void {
    this.authService.openSignup();
  }

  logout(): void {
    this.authService.logout();
    this.clubCount = 0;
    this.formationCount = 0;
    this.studentCount = 0;
  }

  onAuthSuccess(): void {
    this.loadCounts();
  }
}
