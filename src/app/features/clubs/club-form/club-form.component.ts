import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Club, ClubFormValue } from '../../../models/club.model';

@Component({
  selector: 'app-club-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './club-form.component.html',
  styleUrl: './club-form.component.css',
})
export class ClubFormComponent implements OnChanges {
  @Input() club: Club | null = null;
  @Input() saving = false;
  @Input() errorMessage = '';
  @Output() submitted = new EventEmitter<ClubFormValue>();
  @Output() cancelled = new EventEmitter<void>();

  value: ClubFormValue = { name: '', description: '' };

  ngOnChanges(): void {
    this.value = this.club
      ? { name: this.club.name, description: this.club.description }
      : { name: '', description: '' };
  }
}
