export function downloadCsv(filename: string, headers: readonly string[], rows: readonly (readonly (string | number | boolean | null | undefined)[])[]): void {
  const escape = (value: string | number | boolean | null | undefined): string => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const content = `\uFEFF${[headers, ...rows].map((row) => row.map(escape).join(';')).join('\r\n')}`;
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
}
