export type ID = string;
/** ISO-8601 date-time string, as returned by the API. */
export type ISODate = string;

export type SortDirection = 'asc' | 'desc';

/** Query params every paginated list endpoint receives. */
export interface ListParams {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortDir?: SortDirection;
  /** Inclusive yyyy-mm-dd range. */
  dateFrom?: string;
  dateTo?: string;
}

/** Shape the UI expects for any paginated list. Map the backend response to this in the service layer. */
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

/** Normalised error every service throws (see utils/errors.ts). */
export interface ApiError {
  status?: number;
  message: string;
  /** Field-level validation errors keyed by field name, if the backend returns them. */
  fieldErrors?: Record<string, string>;
}

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export interface ChartPoint {
  label: string;
  value: number;
}

export interface NamedValue {
  name: string;
  value: number;
}
