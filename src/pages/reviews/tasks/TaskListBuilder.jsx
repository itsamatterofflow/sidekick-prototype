// Figma: Task List Builder, "task list setup" (5623:396780): breadcrumb "Review Details ›
// Tasks Builder", Finish; Stakeholders / Individuals tabs; each task list has Task List Name*,
// Select Assignee* (searchable multi-select, 5623:396796), Due Date, ⋮ and collapse; task rows
// have ⠿, number, code, Task Type (5623:396804); once typed: Task Name, Description and, for
// Model Review / Model Edit, Choose Review Object (5623:396816 → 6637:465311). Footer: Add New
// Task, Save As Task Library; then Add Task List. Autosaves; Finish validates and returns.
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import BuilderLayout from '../../../layouts/BuilderLayout.jsx';
import Avatar from '../../../components/Avatar/Avatar.jsx';
import Button from '../../../components/Button/Button.jsx';
import DateField from '../../../components/DateField/DateField.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import Menu from '../../../components/Menu/Menu.jsx';
import Select from '../../../components/Select/Select.jsx';
import Tabs from '../../../components/Tabs/Tabs.jsx';
import TextField from '../../../components/TextField/TextField.jsx';
import { useToast } from '../../../components/Toast/useToast.js';
import { people, personById, reviews } from '../../../utils/storage.js';
import { formatStamp } from '../../../utils/format.js';
import { entityById } from '../../../seed/repository.js';
import NotFound from '../../system/NotFound.jsx';
import ReviewObjectPicker from './ReviewObjectPicker.jsx';
import { NEEDS_OBJECT, TASK_TYPES, newTask, newTaskList, validateTaskLists } from './taskTypes.js';
import '../ReviewBuilder.css';
import './TaskListBuilder.css';

const TABS = [
  { key: 'stakeholders', label: 'Stakeholders' },
  { key: 'individuals', label: 'Individuals' },
];
const TYPE_OPTIONS = TASK_TYPES.map((t) => ({ value: t, label: t }));

export default function TaskListBuilder() {
  const { id } = useParams();
  const review = reviews.get(id);
  if (!review) return <NotFound />;
  if (review.status !== 'draft') return <Navigate to={`/reviews/${id}`} replace />;
  return <Builder key={id} review={review} />;
}

function Builder({ review }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [lists, setLists] = useState(() =>
    review.taskLists?.length ? review.taskLists : [newTaskList()],
  );
  const [tab, setTab] = useState('individuals');
  const [saveState, setSaveState] = useState('idle'); // idle | saving | saved
  const [showErrors, setShowErrors] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [picker, setPicker] = useState(null); // { listId, taskId }
  const pending = useRef(null);
  const [meta, setMeta] = useState(() => ({
    createdBy: review.createdBy,
    createdAt: review.createdAt,
    modifiedBy: review.modifiedBy,
    modifiedAt: review.modifiedAt,
  }));

  useEffect(() => {
    document.title = 'Tasks Builder · Sidekick';
  }, []);

  // Autosave 500ms after the last change; flush when leaving the page.
  const persist = (next) => {
    const saved = reviews.update(review.id, { taskLists: next });
    if (saved)
      setMeta((m) => ({ ...m, modifiedBy: saved.modifiedBy, modifiedAt: saved.modifiedAt }));
    setSaveState('saved');
  };
  const persistRef = useRef(persist);
  useEffect(() => {
    persistRef.current = persist;
  });
  useEffect(
    () => () => {
      if (pending.current) {
        clearTimeout(pending.current.timer);
        reviews.update(review.id, { taskLists: pending.current.next });
      }
    },
    [review.id],
  );

  const change = (fn) => {
    const next = fn(lists);
    setLists(next);
    setSaveState('saving');
    if (pending.current) clearTimeout(pending.current.timer);
    const timer = setTimeout(() => {
      pending.current = null;
      persistRef.current(next);
    }, 500);
    pending.current = { timer, next };
  };
  const updateList = (listId, patch) =>
    change((ls) => ls.map((l) => (l.id === listId ? { ...l, ...patch } : l)));
  const updateTask = (listId, taskId, patch) =>
    change((ls) =>
      ls.map((l) =>
        l.id === listId
          ? { ...l, tasks: l.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) }
          : l,
      ),
    );

  const addTask = (listId) => {
    const t = newTask();
    change((ls) => ls.map((l) => (l.id === listId ? { ...l, tasks: [...l.tasks, t] } : l)));
    requestAnimationFrame(() => document.getElementById(`${t.id}-type`)?.focus());
  };
  const removeTask = (listId, taskId) => {
    change((ls) =>
      ls.map((l) =>
        l.id === listId ? { ...l, tasks: l.tasks.filter((t) => t.id !== taskId) } : l,
      ),
    );
    toast.show({ title: 'Task removed', tone: 'success' });
  };
  const moveTask = (listId, index, by) =>
    change((ls) =>
      ls.map((l) => {
        if (l.id !== listId) return l;
        const tasks = [...l.tasks];
        const [t] = tasks.splice(index, 1);
        tasks.splice(index + by, 0, t);
        return { ...l, tasks };
      }),
    );
  const addList = () => {
    const l = newTaskList();
    change((ls) => [...ls, l]);
    requestAnimationFrame(() => document.getElementById(`${l.id}-name`)?.focus());
  };
  const duplicateList = (list) => {
    const copy = {
      ...newTaskList(),
      name: list.name ? `${list.name} (copy)` : '',
      assigneeIds: list.assigneeIds,
      dueDate: list.dueDate,
      tasks: list.tasks.map((t) => ({ ...t, id: newTask().id })),
    };
    change((ls) => [...ls, copy]);
    toast.show({ title: 'Task list duplicated', tone: 'success' });
  };
  const deleteList = (list) => {
    change((ls) => ls.filter((l) => l.id !== list.id));
    toast.show({ title: `${list.name || 'Task list'} deleted`, tone: 'success' });
  };
  const saveToLibrary = (list) =>
    list.name.trim()
      ? toast.show({ title: `“${list.name}” saved to your task library`, tone: 'success' })
      : toast.show({
          title: 'Name the task list first',
          description: 'The task library keys lists by name.',
          tone: 'warning',
        });

  const errors = showErrors ? validateTaskLists(lists) : {};
  const err = (key) => errors[key];

  const finish = async () => {
    const found = validateTaskLists(lists);
    setShowErrors(true);
    if (!lists.length) {
      toast.show({ title: 'Add a task list first', tone: 'warning' });
      return;
    }
    const first = Object.keys(found)[0];
    if (first) {
      toast.show({
        title: 'Some task details are missing',
        description: `${Object.keys(found).length} to fix, starting with the highlighted field.`,
        tone: 'warning',
      });
      const list = lists.find(
        (l) => first.startsWith(l.id) || l.tasks.some((t) => first.startsWith(t.id)),
      );
      if (list?.collapsed) updateList(list.id, { collapsed: false });
      requestAnimationFrame(() => document.getElementById(first)?.focus());
      return;
    }
    setFinishing(true);
    if (pending.current) {
      clearTimeout(pending.current.timer);
      pending.current = null;
    }
    reviews.update(review.id, { taskLists: lists });
    await reviews.saveTasks(review.id);
    toast.show({ title: 'Task lists saved', tone: 'success' });
    navigate(`/reviews/${review.id}/builder`);
  };

  const pickerTask = picker
    ? lists.find((l) => l.id === picker.listId)?.tasks.find((t) => t.id === picker.taskId)
    : null;
  const creator = personById(meta.createdBy);
  const modifier = personById(meta.modifiedBy);

  return (
    <BuilderLayout
      review={review}
      current="tasks"
      steps={false}
      title="Tasks Builder"
      breadcrumb={{ label: 'Review Details', to: `/reviews/${review.id}/builder` }}
      actions={
        <>
          <span className="tl__save" role="status">
            {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Draft saved' : ''}
          </span>
          <Button onClick={finish} loading={finishing}>
            Finish
          </Button>
        </>
      }
    >
      <div className="tl">
        <Tabs label="Assign tasks to" tabs={TABS} value={tab} onChange={setTab}>
          {tab === 'stakeholders' ? (
            <p className="tl__soon">Assigning tasks to stakeholder groups is coming later.</p>
          ) : (
            <div className="tl__body">
              {lists.length === 0 && (
                <p className="tl__empty">No task lists yet. Add one to start assigning tasks.</p>
              )}
              {lists.map((list, li) => (
                <TaskListCard
                  key={list.id}
                  list={list}
                  index={li}
                  code={review.code}
                  err={err}
                  onList={(patch) => updateList(list.id, patch)}
                  onTask={(taskId, patch) => updateTask(list.id, taskId, patch)}
                  onAddTask={() => addTask(list.id)}
                  onRemoveTask={(taskId) => removeTask(list.id, taskId)}
                  onMoveTask={(i, by) => moveTask(list.id, i, by)}
                  onPickObject={(taskId) => setPicker({ listId: list.id, taskId })}
                  onDuplicate={() => duplicateList(list)}
                  onDelete={() => deleteList(list)}
                  onSaveLibrary={() => saveToLibrary(list)}
                />
              ))}
              <div>
                <Button variant="secondary" icon="add" onClick={addList}>
                  Add Task List
                </Button>
              </div>
            </div>
          )}
        </Tabs>
      </div>

      <dl className="rb-meta">
        <div className="rb-meta__item">
          <dt>Created By:</dt>
          <dd>
            <Avatar person={creator} size="sm" showName />
            <span className="rb-meta__time">{formatStamp(meta.createdAt)}</span>
          </dd>
        </div>
        <div className="rb-meta__item">
          <dt>Modified By:</dt>
          <dd>
            <Avatar person={modifier} size="sm" showName />
            <span className="rb-meta__time">{formatStamp(meta.modifiedAt)}</span>
          </dd>
        </div>
      </dl>

      {pickerTask && (
        <ReviewObjectPicker
          review={review}
          value={pickerTask.objectId}
          onClose={() => setPicker(null)}
          onChoose={(objectId) => {
            updateTask(picker.listId, picker.taskId, { objectId });
            setPicker(null);
          }}
        />
      )}
    </BuilderLayout>
  );
}

function TaskListCard({
  list,
  index,
  code,
  err,
  onList,
  onTask,
  onAddTask,
  onRemoveTask,
  onMoveTask,
  onPickObject,
  onDuplicate,
  onDelete,
  onSaveLibrary,
}) {
  const label = list.name || `Task list ${index + 1}`;
  const team = people().map((p) => ({ value: p.id, label: p.name }));
  const chosen = list.assigneeIds.map(personById).filter(Boolean);
  const assigneeLabel = chosen.length ? (
    <span className="tl__assignee">
      <Avatar person={chosen[0]} size="sm" />
      {chosen[0].name}
      {chosen.length > 1 && <span className="tl__more">+{chosen.length - 1}</span>}
    </span>
  ) : null;
  const headErrors = [err(`${list.id}-name`), err(`${list.id}-assignee`)].filter(Boolean);
  const headErrId = `${list.id}-errors`;

  return (
    <section className="tl__list" aria-label={label}>
      <div className="tl__head">
        <div className="tl__req">
          <TextField
            id={`${list.id}-name`}
            className="tl__name"
            aria-label="Task list name"
            aria-required="true"
            placeholder="Task List Name"
            value={list.name}
            invalid={Boolean(err(`${list.id}-name`))}
            aria-invalid={err(`${list.id}-name`) ? true : undefined}
            aria-describedby={headErrors.length ? headErrId : undefined}
            onChange={(e) => onList({ name: e.target.value })}
          />
          <span className="tl__star" aria-hidden="true">
            *
          </span>
        </div>
        <div className="tl__req">
          <Select
            id={`${list.id}-assignee`}
            size="compact"
            aria-label="Assignees"
            multiple
            searchable
            searchPlaceholder="Search for a team member"
            heading="Individuals"
            leadingIcon={chosen.length ? undefined : 'person'}
            placeholder="Select Assignee"
            triggerLabel={assigneeLabel}
            options={team}
            value={list.assigneeIds}
            invalid={Boolean(err(`${list.id}-assignee`))}
            aria-describedby={headErrors.length ? headErrId : undefined}
            onChange={(assigneeIds) => onList({ assigneeIds })}
          />
          <span className="tl__star" aria-hidden="true">
            *
          </span>
        </div>
        <DateField
          className="tl__date"
          aria-label="Due date"
          value={list.dueDate}
          onChange={(e) => onList({ dueDate: e.target.value })}
        />
        <span className="tl__head-end">
          <Menu
            label={`${label} options`}
            items={[
              { label: 'Duplicate task list', onSelect: onDuplicate },
              { label: 'Delete task list', onSelect: onDelete },
            ]}
          />
          <Button
            variant="subtle"
            size="sm"
            icon="chevron-down"
            className={list.collapsed ? 'tl__toggle tl__toggle--closed' : 'tl__toggle'}
            aria-label={`${list.collapsed ? 'Expand' : 'Collapse'} ${label}`}
            aria-expanded={!list.collapsed}
            onClick={() => onList({ collapsed: !list.collapsed })}
          />
        </span>
      </div>
      {headErrors.length > 0 && (
        <p className="tl__errors" id={headErrId}>
          <Icon name="error" size={14} />
          {headErrors.join(' ')}
        </p>
      )}

      {!list.collapsed && (
        <>
          <ol className="tl__tasks" aria-label={`Tasks in ${label}`}>
            {list.tasks.map((task, ti) => (
              <TaskRow
                key={task.id}
                task={task}
                number={ti + 1}
                code={`${code}-L${index + 1}-T${ti + 1}`}
                first={ti === 0}
                last={ti === list.tasks.length - 1}
                err={err}
                onChange={(patch) => onTask(task.id, patch)}
                onRemove={() => onRemoveTask(task.id)}
                onMove={(by) => onMoveTask(ti, by)}
                onPickObject={() => onPickObject(task.id)}
              />
            ))}
          </ol>
          <div className="tl__foot">
            <Button variant="subtle" size="sm" icon="add" onClick={onAddTask}>
              Add New Task
            </Button>
            <Button variant="subtle" size="sm" icon="save" onClick={onSaveLibrary}>
              Save As Task Library
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

function TaskRow({
  task,
  number,
  code,
  first,
  last,
  err,
  onChange,
  onRemove,
  onMove,
  onPickObject,
}) {
  const object = task.objectId ? entityById(task.objectId) : null;
  const rowErrors = [
    err(`${task.id}-type`),
    err(`${task.id}-name`),
    err(`${task.id}-object`),
  ].filter(Boolean);
  const errId = `${task.id}-errors`;
  const described = rowErrors.length ? errId : undefined;
  return (
    <li className="tl__task">
      <div className="tl__row">
        <Icon name="drag" size={16} className="tl__grip" />
        <span className="tl__num">{number}</span>
        <span className="tl__code">{code}</span>
        <Select
          id={`${task.id}-type`}
          size="compact"
          className="tl__type"
          aria-label={`Task ${number} type`}
          heading="Task Type"
          leadingIcon="task-type"
          placeholder="Task Type"
          options={TYPE_OPTIONS}
          value={task.type}
          invalid={Boolean(err(`${task.id}-type`))}
          aria-describedby={described}
          onChange={(type) =>
            onChange({ type, objectId: NEEDS_OBJECT.has(type) ? task.objectId : '' })
          }
        />
        {task.type && (
          <>
            <TextField
              id={`${task.id}-name`}
              className="tl__field"
              aria-label={`Task ${number} name`}
              placeholder="Task Name"
              value={task.name}
              invalid={Boolean(err(`${task.id}-name`))}
              aria-invalid={err(`${task.id}-name`) ? true : undefined}
              aria-describedby={described}
              onChange={(e) => onChange({ name: e.target.value })}
            />
            <TextField
              className="tl__field"
              aria-label={`Task ${number} description`}
              placeholder="Description"
              value={task.description}
              onChange={(e) => onChange({ description: e.target.value })}
            />
            {NEEDS_OBJECT.has(task.type) && (
              <button
                type="button"
                id={`${task.id}-object`}
                className={`control select__trigger tl__object ${
                  err(`${task.id}-object`) ? 'control--invalid' : ''
                }`}
                aria-haspopup="dialog"
                aria-label={`Task ${number} review object: ${object?.label || 'none chosen'}`}
                aria-describedby={described}
                title={object?.label}
                onClick={onPickObject}
              >
                <Icon name="file" size={16} className="control__icon" />
                <span className={object ? 'select__value' : 'select__placeholder'}>
                  {object?.label || 'Choose Review Object'}
                </span>
                <Icon name="chevron-down" size={16} className="control__icon select__chevron" />
              </button>
            )}
          </>
        )}
        <span className="tl__row-end">
          <Menu
            label={`Task ${number} actions`}
            items={[
              { label: 'Move up', onSelect: () => onMove(-1), disabled: first },
              { label: 'Move down', onSelect: () => onMove(1), disabled: last },
              { label: 'Remove task', onSelect: onRemove },
            ]}
          />
        </span>
      </div>
      {rowErrors.length > 0 && (
        <p className="tl__errors" id={errId}>
          <Icon name="error" size={14} />
          {rowErrors.join(' ')}
        </p>
      )}
    </li>
  );
}
