export interface Club {
  id: number;
  name: string;
  description: string;
  createDate?: string;
}

export interface ClubFormValue {
  name: string;
  description: string;
}
