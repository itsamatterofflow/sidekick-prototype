// Task bar above the diagram (4395:1301325, "task builder widget"): number, status, view
// type, title, description (expandable), entity tag, people, due date, ⋮.
// Props: task, number, entity (label), people (person[]), onStatus(status), onCopyLink().
import { useRef, useState } from 'react';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import Menu from '../../../components/Menu/Menu.jsx';
import OptionMenu from '../../../components/Popover/OptionMenu.jsx';
import Tag from '../../../components/Tag/Tag.jsx';
import { formatYmd } from '../../../utils/format.js';
import { Chip } from './CommentChips.jsx';

const STATUSES = [
  { value: 'Not started', iconName: 'circle' },
  { value: 'In progress', iconName: 'in-progress' },
  { value: 'Complete', iconName: 'check-circle' },
].map((s) => ({ ...s, label: s.value, icon: <Icon name={s.iconName} size={16} /> }));

export default function TaskBar({ task, number, entity, people, onStatus, onCopyLink }) {
  const statusRef = useRef(null);
  const [menu, setMenu] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const extra = people.length - 2;

  return (
    <div className="tb">
      <div className="tb__row">
        <span className="tb__number">
          <span className="visually-hidden">Task </span>
          {number}
        </span>
        <Chip
          chipRef={statusRef}
          label={`Task status: ${task.status}`}
          open={menu}
          onClick={() => setMenu((o) => !o)}
        >
          {STATUSES.find((s) => s.value === task.status)?.icon}
        </Chip>
        <span className="c-chip c-chip--static tb__view" title="Entity view">
          <Icon name="entity-view" size={16} />
        </span>
        <h1 className="tb__title" title={task.title}>
          {task.title}
        </h1>
        <p className="tb__description">{!expanded && task.description}</p>
        {task.description && (
          <button
            type="button"
            className="tb__expand"
            aria-label="Task description"
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
          >
            <Icon name="chevron-down" size={16} />
          </button>
        )}
        <Tag className="tb__entity"># {entity}</Tag>
        <span className="tb__people">
          {people.slice(0, 2).map((p) => (
            <Avatar key={p.id} person={p} />
          ))}
          {extra > 0 && (
            <span
              className="tb__extra"
              title={people
                .slice(2)
                .map((p) => p.name)
                .join(', ')}
            >
              +{extra}
            </span>
          )}
        </span>
        {task.dueDate && (
          <Tag tone="outline" icon="calendar" className="tb__due">
            Due {formatYmd(task.dueDate)}
          </Tag>
        )}
        <Menu label="Task actions" items={[{ label: 'Copy link', onSelect: onCopyLink }]} />
      </div>
      {expanded && <p className="tb__full">{task.description}</p>}
      {menu && (
        <OptionMenu
          anchorRef={statusRef}
          heading="Task status"
          value={task.status}
          options={STATUSES}
          onSelect={(s) => {
            onStatus(s);
            setMenu(false);
            statusRef.current?.focus();
          }}
          onClose={(back) => {
            setMenu(false);
            if (back) statusRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}
