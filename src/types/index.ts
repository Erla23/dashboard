export type Status = 'active' | 'inactive' | 'pending' | 'blocked';
export type Role = 'admin' | 'editor' | 'viewer' | 'moderator';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: Status;
  department: string;
  joinDate: string;
  lastActive: string;
  sessionsCount: number;
  country: string;
}

export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  column: keyof User | null;
  direction: SortDirection;
}

export interface FilterState {
  search: string;
  status: Status | 'all';
  role: Role | 'all';
}

export interface PaginationState {
  page: number;
  pageSize: number;
}

export interface FetchResult {
  data: User[];
  total: number;
}
