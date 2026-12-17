import type { NamedValue } from './common';

export type ReportType = 'registrations' | 'recruiters' | 'jobs' | 'applications';
export type ExportFormat = 'csv' | 'xlsx' | 'pdf';

export interface ReportParams {
  dateFrom?: string;
  dateTo?: string;
  /** Bucket size for the time series. */
  groupBy?: 'day' | 'week' | 'month';
}

export interface ReportSummaryItem {
  label: string;
  value: number;
  /** % change vs previous equal-length period. */
  change?: number;
}

export type ReportTimelinePoint = { label: string } & Record<string, number | string>;

export interface ReportData {
  type: ReportType;
  summary: ReportSummaryItem[];
  /** Main time series; each point may hold several series keyed by name. */
  timeline: ReportTimelinePoint[];
  /** Series keys present in `timeline` with display names. */
  series: { key: string; name: string }[];
  breakdown: NamedValue[];
  breakdownTitle: string;
  /** Tabular rows for the report table. */
  table: { columns: { key: string; label: string }[]; rows: Record<string, string | number>[] };
}
