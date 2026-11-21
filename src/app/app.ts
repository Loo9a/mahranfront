import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ClubsPageComponent } from './features/clubs/clubs-page/clubs-page.component';
import { FormationsPageComponent } from './features/formations/formations-page/formations-page.component';
import { StudentsPageComponent } from './features/students/students-page/students-page.component';
import { FormationService } from './services/formation.service';
import { StudentService } from './services/student.service';

type ManagementPage = 'clubs' | 'formations' | 'students';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ClubsPageComponent, FormationsPageComponent, StudentsPageComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent {
  private readonly formationService = inject(FormationService);
  private readonly studentService = inject(StudentService);
  page: ManagementPage = 'clubs';
  clubCount = 0;
  formationCount = 0;
  studentCount = 0;
  collapsed = false;   // sidebar réduite (desktop)
menuOpen = false;    // tiroir ouvert (mobile)
dark = false;        // mode sombre

  constructor() {
    this.formationService.getAll().subscribe({ next: response => this.formationCount = response.content?.length ?? 0 });
    this.studentService.getAll().subscribe({ next: response => this.studentCount = response.content?.length ?? 0 });
  }

  selectPage(page: ManagementPage): void { this.page = page; }
}
