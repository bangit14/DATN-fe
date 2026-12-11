export type Nullable<T> = T | null;

export interface PaginationParams {
  page: number;
  size: number;
  sortBy?: string;
  direction?: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
