import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club } from '../../../models/club.model';
import { Formation, FormationFormValue, FORMATION_THEMES } from '../../../models/formation.model';

@Component({
  selector: 'app-formation-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './formation-form.component.html',
  styleUrl: './formation-form.component.css',
})
export class FormationFormComponent implements OnChanges {
  @Input() formation: Formation | null = null;
  @Input() clubs: Club[] = [];
  @Input() saving = false;
  @Input() errorMessage = '';
  @Output() submitted = new EventEmitter<FormationFormValue>();
  @Output() cancelled = new EventEmitter<void>();

  themes = FORMATION_THEMES;
  value: FormationFormValue = { theme: '', clubId: 0 };

  ngOnChanges(): void {
    this.value = this.formation
      ? { theme: this.formation.theme, clubId: this.formation.club?.id ?? 0 }
      : { theme: '', clubId: 0 };
  }

  themeLabel(theme: string): string {
    if (theme === 'HTML_CSS') return 'HTML / CSS';
    if (theme === 'CPLUSPLUS') return 'C++';
    if (theme === 'CSHARP') return 'C#';
    return theme.charAt(0) + theme.slice(1).toLocaleLowerCase().replace('_', ' / ');
  }
}
