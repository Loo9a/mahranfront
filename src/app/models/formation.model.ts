import { Club } from './club.model';

export interface Formation {
  id: number;
  theme: string;
  club?: Club;
}

export interface FormationFormValue {
  theme: string;
  clubId: number;
}

export const FORMATION_THEMES = [
  'JAVA', 'PYTHON', 'JAVASCRIPT', 'CSHARP', 'RUBY', 'PHP', 'SWIFT', 'KOTLIN',
  'GO', 'RUST', 'HTML_CSS', 'SQL', 'TYPESCRIPT', 'CPLUSPLUS', 'C',
];
