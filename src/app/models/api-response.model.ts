export interface ApiResponse<T> {
  status: string;
  message?: string;
  content: T;
}

export interface PageData<T> {
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  data: T[];
}
