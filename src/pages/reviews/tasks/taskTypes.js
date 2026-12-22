// Task Type menu in the Task List builder (5623:396804), in Figma order.
export const TASK_TYPES = [
  'Action Item',
  'Analysis',
  'Artifact Generation',
  'Artifact Sign-off',
  'Comment Resolution',
  'Managerial',
  'Model Edit',
  'Model Review',
  'Review Management',
  'Task Sign-off',
  'Custom',
];

// Types that point at a model object ("Choose Review Object", 5623:396808).
export const NEEDS_OBJECT = new Set(['Model Review', 'Model Edit']);

const uid = () => Math.random().toString(36).slice(2, 9);
export const newTask = () => ({
  id: `tk-${uid()}`,
  type: '',
  name: '',
  description: '',
  objectId: '',
});
export const newTaskList = () => ({
  id: `tl-${uid()}`,
  name: '',
  assigneeIds: [],
  dueDate: '',
  collapsed: false,
  tasks: [newTask()],
});

// Finish validation: { [fieldId]: message }. Field ids match the inputs' DOM ids.
export function validateTaskLists(lists) {
  const errors = {};
  lists.forEach((l) => {
    if (!l.name.trim()) errors[`${l.id}-name`] = 'Name this task list.';
    if (!l.assigneeIds.length) errors[`${l.id}-assignee`] = 'Choose at least one assignee.';
    l.tasks.forEach((t, i) => {
      if (!t.type) errors[`${t.id}-type`] = `Task ${i + 1}: choose a task type.`;
      else if (!t.name.trim()) errors[`${t.id}-name`] = `Task ${i + 1}: name the task.`;
      else if (NEEDS_OBJECT.has(t.type) && !t.objectId)
        errors[`${t.id}-object`] = `Task ${i + 1}: choose a review object.`;
    });
  });
  return errors;
}
