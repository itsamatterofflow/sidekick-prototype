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
// "a second ago", "5 minutes ago", "2 hours ago", else the date (DRP "Saved a second ago").
export function formatAgo(iso, now = new Date()) {
  const s = Math.max(0, Math.round((now - new Date(iso)) / 1000));
  if (s < 45) return 'a second ago';
  const m = Math.round(s / 60);
  if (m < 60) return m === 1 ? 'a minute ago' : `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? 'an hour ago' : `${h} hours ago`;
  return 'on ' + formatStamp(iso);
}

export function formatPosted(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  const h = d.getHours() % 12 || 12;
  const ampm = d.getHours() < 12 ? 'am' : 'pm';
  return `Posted ${p(d.getMonth() + 1)}/${p(d.getDate())}/${String(d.getFullYear()).slice(2)} at ${h}:${p(d.getMinutes())}${ampm}`;
}
