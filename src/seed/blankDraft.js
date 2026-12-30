// "blank" demo state: same as "default", but the draft has only a name and a lead, for showing
// the Review Builder being filled in from the start.
import { build as buildDefault } from './default.js';

const BLANK = {
  leadIds: ['maria'],
  lockingDate: '',
  closingDate: '',
  purpose: '',
  description: '',
  guidance: '',
  package: undefined,
  taskLists: undefined,
  tasksComplete: undefined,
};

export function build(now) {
  const d = buildDefault(now);
  return {
    ...d,
    reviews: d.reviews.map((r) => (r.status === 'draft' ? { ...r, ...BLANK } : r)),
  };
}
