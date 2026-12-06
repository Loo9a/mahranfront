import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club } from '../../../models/club.model';
import { Formation } from '../../../models/formation.model';
import { Student, StudentFormValue } from '../../../models/student.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.css',
})
export class StudentFormComponent implements OnChanges {
  @Input() student: Student | null = null;
  @Input() clubs: Club[] = [];
  @Input() formations: Formation[] = [];
  @Input() saving = false;
  @Input() errorMessage = '';
  @Output() submitted = new EventEmitter<StudentFormValue>();
  @Output() cancelled = new EventEmitter<void>();

  value: StudentFormValue = { firstName: '', lastName: '', email: '', clubId: 0, formationId: 0 };

  ngOnChanges(): void {
    this.value = this.student
      ? {
          firstName: this.student.firstName,
          lastName: this.student.lastName,
          email: this.student.email,
          clubId: this.student.club.id,
          formationId: this.student.formation.id,
        }
      : { firstName: '', lastName: '', email: '', clubId: 0, formationId: 0 };
  }

  get availableFormations(): Formation[] {
    return this.formations.filter(formation => formation.club?.id === Number(this.value.clubId));
  }

  selectClub(): void {
    if (!this.availableFormations.some(formation => formation.id === Number(this.value.formationId))) {
      this.value.formationId = 0;
    }
  }

  themeLabel(theme: string): string {
    if (theme === 'HTML_CSS') return 'HTML / CSS';
    if (theme === 'CPLUSPLUS') return 'C++';
    if (theme === 'CSHARP') return 'C#';
    return theme.charAt(0) + theme.slice(1).toLocaleLowerCase().replace('_', ' / ');
  }
}
