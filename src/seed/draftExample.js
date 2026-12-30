// Example content for the Review Builder's draft (rev-83): Review Details, the Digital Review
// Package and the task lists, complete enough to publish. Lens has no builder yet.
// `at(days, hours)` gives an ISO stamp and `on(days)` a 'yyyy-mm-dd' date, relative to now.
export const draftExample = ({ at, on }) => ({
  leadIds: ['maria', 'erik'],
  lockingDate: on(14),
  closingDate: on(21),
  purpose:
    'Confirm the thermal control system design is ready for fabrication and qualification testing.\n\nReviewers should focus on:\n1. Radiator sizing for the hot case at lunar noon\n2. Heater power and duty cycle through the lunar night\n3. Fault handling when a heater controller fails',
  description:
    'This Critical Design Review covers the thermal control system model in GENESYS, together with the deployable radiator panels it depends on.\n\nThe review package contains the thermal requirements, the heater control functions and components, the interfaces to the radiator panels, and the verification matrix.',
  guidance:
    'Work through your task list and leave comments directly on the element you are reviewing.\n\n1. Read the purpose before you start.\n2. Use one comment per issue so each can be tracked.\n3. Include the requirement ID when a comment affects verification.\n\nComments become read-only on the locking date.',
  package: {
    phase: 'content',
    projectIds: ['p-tcs', 'p-rad'],
    projectsSavedAt: at(-1, 0.2),
    content: {
      'p-tcs': {
        entityIds: [
          'p-tcs:req:1',
          'p-tcs:req:3',
          'p-tcs:req:4',
          'p-tcs:fn:1',
          'p-tcs:fn:3',
          'p-tcs:cmp:4',
          'p-tcs:ifc:4',
          'p-tcs:tbl:1',
          'p-tcs:tbl:2',
        ],
        savedAt: at(-1, 0.3),
      },
      'p-rad': {
        entityIds: ['p-rad:req:1', 'p-rad:req:2', 'p-rad:ifc:3', 'p-rad:ifc:4'],
        savedAt: at(-1, 0.4),
      },
    },
    complete: true,
  },
  taskLists: [
    {
      id: 'tl-thermal',
      name: 'Thermal design review',
      assigneeIds: ['erik', 'keiko'],
      dueDate: on(10),
      collapsed: false,
      tasks: [
        {
          id: 'tk-heater',
          type: 'Model Review',
          name: 'Heater sizing',
          description: 'Check duty cycle',
          objectId: 'p-tcs:cmp:4',
        },
        {
          id: 'tk-radiator',
          type: 'Model Review',
          name: 'Radiator interface',
          description: 'Check the hot case',
          objectId: 'p-rad:ifc:4',
        },
        {
          id: 'tk-hotcold',
          type: 'Analysis',
          name: 'Compare hot and cold case results',
          description: 'Flag parts outside their range',
          objectId: '',
        },
      ],
    },
    {
      id: 'tl-safety',
      name: 'Fault handling',
      assigneeIds: ['aaron'],
      dueDate: on(12),
      collapsed: false,
      tasks: [
        {
          id: 'tk-fault',
          type: 'Model Review',
          name: 'Heater faults',
          description: 'Trace each response',
          objectId: 'p-tcs:req:4',
        },
        {
          id: 'tk-matrix',
          type: 'Model Edit',
          name: 'Verification matrix',
          description: 'Add test methods',
          objectId: 'p-tcs:tbl:2',
        },
        {
          id: 'tk-signoff',
          type: 'Artifact Sign-off',
          name: 'Sign off the thermal test plan',
          description: 'Needed before testing starts',
          objectId: '',
        },
      ],
    },
  ],
  tasksComplete: true,
});
