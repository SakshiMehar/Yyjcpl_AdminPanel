/** Saves a Blob (e.g. an export returned by the backend) as a file. */
export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Builds a CSV Blob from rows (used only to preview exports with sample data). */
export function rowsToCsv(columns: { key: string; label: string }[], rows: Record<string, unknown>[]): Blob {
  const escape = (v: unknown) => {
    const s = v === undefined || v === null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    columns.map(c => escape(c.label)).join(','),
    ...rows.map(r => columns.map(c => escape(r[c.key])).join(',')),
  ];
  return new Blob([`﻿${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' });
}

/** Reads the file name from a Content-Disposition header, if present. */
export function fileNameFromDisposition(header: string | undefined, fallback: string) {
  const match = header?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  return match ? decodeURIComponent(match[1]) : fallback;
}
