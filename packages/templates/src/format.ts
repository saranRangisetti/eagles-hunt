const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(yyyyMM: string | null | undefined, presentLabel = 'Present'): string {
  if (!yyyyMM) return presentLabel;
  const [y, m] = yyyyMM.split('-');
  if (!y || !m) return yyyyMM ?? '';
  const idx = Number(m) - 1;
  return `${MONTHS[idx] ?? ''} ${y}`;
}

export function formatRange(start: string, end: string | null | undefined): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}
