import { Club } from './club.model';
import { Formation } from './formation.model';

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  club: Club;
  formation: Formation;
}

export interface StudentFormValue {
  firstName: string;
  lastName: string;
  email: string;
  clubId: number;
  formationId: number;
}
