// Date helpers. Stored dates are ISO strings; date fields use local 'yyyy-mm-dd'.

/** Local calendar date as 'yyyy-mm-dd'. */
export function localYmd(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** '2024-10-01T15:52:00Z' → '10/01/2024 3:52pm' (Figma footer format). */
export function formatStamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  const h = d.getHours() % 12 || 12;
  const ampm = d.getHours() < 12 ? 'am' : 'pm';
  return `${p(d.getMonth() + 1)}/${p(d.getDate())}/${d.getFullYear()} ${h}:${p(d.getMinutes())}${ampm}`;
}

/** 'yyyy-mm-dd' → 'MM/dd/yyyy' (published header chips). */
export function formatYmd(ymd) {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-');
  return `${m}/${d}/${y}`;
}

/** '2025-05-31T14:30:00Z' → 'Posted 05/31/25 at 2:30pm' (Home comment cards). */
export function formatPosted(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  const h = d.getHours() % 12 || 12;
  const ampm = d.getHours() < 12 ? 'am' : 'pm';
  return `Posted ${p(d.getMonth() + 1)}/${p(d.getDate())}/${String(d.getFullYear()).slice(2)} at ${h}:${p(d.getMinutes())}${ampm}`;
}
