// Home work items: tasks from each published review you're part of, plus the toolbar's
// facet / filter / sort logic (244424:21604). Pure functions, so they can be unit-tested.

export const PAGE_SIZE = 20;

export const BUILT_IN_FACETS = [
  { value: 'all', label: 'All work items' },
  { value: 'mine', label: 'Assigned to me' },
  { value: 'review', label: 'Review tasks' },
  { value: 'comment', label: 'Comment tasks' },
];

export const FILTERS = [
  { value: 'Not started', label: 'Not started' },
  { value: 'In progress', label: 'In progress' },
  { value: 'Complete', label: 'Complete' },
  { value: 'unread', label: 'Has notifications' },
];

export const SORTS = [
  { value: 'review', label: 'Review' },
  { value: 'status', label: 'Status' },
  { value: 'assignee', label: 'Assignee' },
];

export const DATE_SORTS = [
  { value: 'createdAt', label: 'Created Date' },
  { value: 'dueDate', label: 'Due Date' },
];

export const DEFAULT_VIEW = {
  facet: 'all',
  filters: [],
  sortBy: 'review',
  sortDir: 'asc',
  dateBy: 'createdAt',
  dateDir: 'desc',
};

/** Reviews "you have": ones you created, lead, or have a task in. */
export const isMine = (r, me) =>
  r.createdBy === me || (r.leadIds || []).includes(me) || r.tasks.some((t) => t.assigneeId === me);

/** Flatten published reviews you have into work items: { ...task, key, review }. */
export function collectItems(reviews, me) {
  return reviews
    .filter((r) => r.status !== 'draft' && isMine(r, me))
    .flatMap((r) => r.tasks.map((t) => ({ ...t, key: `${r.id}/${t.id}`, review: r })));
}

const STATUS_ORDER = { 'In progress': 0, 'Not started': 1, Complete: 2 };

export function applyView(items, view, me, nameOf = (id) => id) {
  const statuses = view.filters.filter((f) => f !== 'unread');
  const unread = view.filters.includes('unread');
  const out = items.filter((i) => {
    if (view.facet === 'mine' && i.assigneeId !== me) return false;
    if ((view.facet === 'review' || view.facet === 'comment') && i.type !== view.facet)
      return false;
    if (statuses.length && !statuses.includes(i.status)) return false;
    if (unread && !i.notifications) return false;
    return true;
  });
  const key = {
    review: (i) => i.review.name,
    status: (i) => STATUS_ORDER[i.status] ?? 9,
    assignee: (i) => nameOf(i.assigneeId),
  }[view.sortBy];
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const dir1 = view.sortDir === 'asc' ? 1 : -1;
  const dir2 = view.dateDir === 'asc' ? 1 : -1;
  return out.sort(
    (a, b) =>
      dir1 * cmp(key(a), key(b)) ||
      dir2 * cmp(a[view.dateBy] || a.createdAt, b[view.dateBy] || b.createdAt),
  );
}

/** Saved facets are { value, label, view }; built-in facets only set view.facet. */
export const viewForFacet = (facet, saved) =>
  saved.find((f) => f.value === facet)?.view || { ...DEFAULT_VIEW, facet };
