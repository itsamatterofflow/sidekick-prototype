// Option lists for comment menus (page 124:16232): priority, type, approval.
import Icon from '../../../components/Icon/Icon.jsx';
import { PriorityIcon, TypeIcon } from './CommentIcons.jsx';

const labelled = (map) => (value) => map.find((o) => o.value === value)?.label;

export const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
  { value: 'none', label: 'No Priority' },
].map((o) => ({ ...o, icon: <PriorityIcon level={o.value} /> }));

export const TYPES = [
  { value: 'standard', label: 'Standard' },
  { value: 'question', label: 'Question' },
  { value: 'decision', label: 'Decision' },
].map((o) => ({ ...o, icon: <TypeIcon type={o.value} /> }));

export const APPROVALS = [
  { value: 'pending', label: 'Pending', iconName: 'subtract' },
  { value: 'approved', label: 'Approved', iconName: 'check' },
  { value: 'disapproved', label: 'Disapproved', iconName: 'dismiss' },
].map((o) => ({ ...o, icon: <Icon name={o.iconName} size={16} /> }));

export const priorityLabel = labelled(PRIORITIES);
export const typeLabel = labelled(TYPES);

/**
 * Comment types for a menu. Decisions exist only as replies, and only a resolver of the
 * conversation can leave one ("resolution role - leave a decision", 5049:837380).
 */
export function typeOptions({ isReply, resolverIds = [], me }) {
  if (!isReply) return TYPES.slice(0, 2);
  const allowed = resolverIds.includes(me);
  return TYPES.map((o) =>
    o.value === 'decision' && !allowed
      ? {
          ...o,
          disabled: true,
          hint: resolverIds.length ? 'Only the resolver can decide' : 'Assign a resolver first',
        }
      : o,
  );
}
