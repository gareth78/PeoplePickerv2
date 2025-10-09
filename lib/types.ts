export interface User {
  id: string;
  displayName: string;
  title?: string | null;
  email: string;
  officeLocation?: string | null;
  avatarUrl?: string | null;
}

export interface PaginatedUsers {
  items: User[];
  nextCursor: string | null;
}

export interface ApiHealth {
  ok: boolean;
  status: number;
  ts: string;
  ms?: number;
  error?: string;
}

export interface PeopleApiResponse extends PaginatedUsers {}
