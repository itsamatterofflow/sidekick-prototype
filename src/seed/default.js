// "default" demo state: one filled-in draft review in the builder and two published reviews whose
// tasks are the work items on Home (244424:21604). Dates are relative to `now`.
// Task types: 'review' (open the task) and 'comment' (resolve a comment; go to conversation).
import { buildConversations } from './conversations.js';
import { draftExample } from './draftExample.js';
import { PEOPLE } from './people.js';

const day = 24 * 60 * 60 * 1000;
const iso = (d) => d.toISOString();
const ymd = (d) => d.toISOString().slice(0, 10);

export function build(now) {
  const t = now.getTime();
  const at = (days, hours = 0) => iso(new Date(t + days * day + hours * 3600 * 1000));
  const on = (days) => ymd(new Date(t + days * day));
  const conversations = buildConversations({ at });
  // Review tasks carry their conversations; the comment counts on Home come from them.
  const withConversations = (r) => ({
    ...r,
    tasks: r.tasks.map((task) => {
      if (task.type !== 'review') return task;
      const list = conversations[`${r.id}/${task.id}`] || [];
      return {
        ...task,
        conversations: list,
        commentSeq: Math.max(0, ...list.flatMap((c) => c.messages.map((m) => m.number))),
        comments: {
          resolved: list.filter((c) => c.messages.some((m) => m.type === 'decision')).length,
          total: list.length,
        },
      };
    }),
  });
  const state = {
    currentUserId: 'maria',
    people: PEOPLE,
    reviews: [
      {
        id: 'rev-81',
        number: 81,
        code: 'PFS',
        type: 'Static Review',
        status: 'published',
        reviewState: 'Locked',
        name: 'Propulsion Feed System CDR',
        leadIds: ['maria', 'daisy'],
        lockingDate: on(-2),
        closingDate: on(5),
        purpose:
          'Close out the Critical Design Review of the propellant feed system before qualification testing.',
        description:
          'Covers the feed system model in GENESYS: valves, regulators, line sizing and the pressurization sequence.',
        guidance:
          'Comments are locked. Resolve the open comments assigned to you before the closing date.',
        createdBy: 'maria',
        createdAt: at(-20),
        modifiedBy: 'daisy',
        modifiedAt: at(-3),
        tasks: [
          {
            id: 't1',
            type: 'review',
            code: 'PFS-001',
            title: 'Review regulator sizing',
            description:
              'Check the regulator flow capacity against the peak demand in the descent burn, including the margin policy for two-engine-out cases. Confirm the sizing assumptions match the latest propellant budget.',
            assigneeId: 'maria',
            status: 'In progress',
            fileName: 'FeedSystem_Regulators_v2.4',
            createdAt: at(-14),
            dueDate: on(4),
            notifications: 2,
          },
          {
            id: 't2',
            type: 'review',
            code: 'PFS-002',
            title: 'Review pressurization sequence',
            description:
              'Walk through the pressurization sequence state machine and confirm each transition has a guard condition and a fault response.',
            assigneeId: 'daisy',
            status: 'Not started',
            fileName: 'FeedSystem_Pressurization_v1.3',
            createdAt: at(-13),
            dueDate: on(5),
            notifications: 0,
          },
          {
            id: 't3',
            type: 'comment',
            code: 'PFS-FUI-003',
            title: 'Resolve PFS-1-T-1-C-4',
            source: { taskId: 't1', conversationId: 'c4' },
            description: '',
            assigneeId: 'maria',
            status: 'In progress',
            fileName: 'FeedSystem_Regulators_v2.4',
            createdAt: at(-6),
            comments: null,
            notifications: 1,
            comment: {
              authorId: 'john',
              postedAt: at(-6, -3),
              text: 'The regulator lock-up pressure in the table doesn’t match the value used in the sizing analysis. Which one is current?',
            },
          },
          {
            id: 't4',
            type: 'comment',
            code: 'PFS-FUI-004',
            title: 'Resolve PFS-1-T-2-C-1',
            source: { taskId: 't2', conversationId: 'c1' },
            description: '',
            assigneeId: 'daisy',
            status: 'Complete',
            fileName: 'FeedSystem_Pressurization_v1.3',
            createdAt: at(-9),
            comments: null,
            notifications: 0,
            comment: {
              authorId: 'keiko',
              postedAt: at(-9, -5),
              text: 'Add a timeout to the repressurization state so a stuck valve can’t hold the sequence indefinitely.',
            },
          },
        ],
      },
      {
        id: 'rev-82',
        number: 82,
        code: 'LLA',
        type: 'Static Review',
        status: 'published',
        reviewState: 'Accepting Comments',
        name: 'Lunar Lander Avionics PDR',
        leadIds: ['john', 'maria', 'keiko', 'daisy'],
        lockingDate: on(10),
        closingDate: on(17),
        purpose:
          'Confirm the avionics architecture for the lunar lander meets the mission requirements before detailed design begins.\n\nReviewers should focus on:\n1. Flight computer redundancy and failover\n2. Power budget across descent and surface phases\n3. Interfaces between the guidance unit and propulsion controller\n\nComments on anything outside this scope are welcome, but please tag them as out of scope.',
        description:
          'This Preliminary Design Review covers the avionics subsystem model (version 3.2) in GENESYS, including the logical architecture, the interface control definitions and the allocated requirements.\n\nThe review package contains the system diagrams, the requirements table and the trade study for the flight computer.',
        guidance:
          'Open each item in the Digital Review Package and leave comments directly on the element you are reviewing.\n\n1. Read the purpose before you start.\n2. Use one comment per issue so each can be tracked.\n3. Mark a task complete once all of its items are reviewed.\n\nThe review locks on the locking date; after that, comments are read-only.',
        createdBy: 'maria',
        createdAt: at(-6),
        modifiedBy: 'john',
        modifiedAt: at(-2),
        tasks: [
          {
            id: 't1',
            type: 'review',
            code: 'LLA-001',
            title: 'Review flight computer redundancy',
            description:
              'Assess the dual-string flight computer architecture: failover timing, cross-strapping of sensors and the health monitoring that triggers a switchover. Flag any single points of failure.',
            assigneeId: 'keiko',
            status: 'In progress',
            fileName: 'Avionics_FlightComputer_v3.2',
            createdAt: at(-5),
            dueDate: on(9),
            notifications: 4,
          },
          {
            id: 't2',
            type: 'review',
            code: 'LLA-002',
            title: 'Check descent power budget',
            description:
              'Compare the power draw of each avionics unit during powered descent against the battery capacity and the solar array output at touchdown. Note any unit running above its allocation.',
            assigneeId: 'john',
            status: 'Not started',
            fileName: 'Avionics_PowerBudget_v3.2',
            createdAt: at(-5, 1),
            dueDate: on(10),
            notifications: 0,
          },
          {
            id: 't3',
            type: 'review',
            code: 'LLA-003',
            title: 'Verify guidance-to-propulsion interfaces',
            description:
              'Trace every message between the guidance unit and the propulsion controller to its interface control definition and confirm units, rates and timing match on both sides.',
            assigneeId: 'maria',
            status: 'Complete',
            fileName: 'FlightControlUnit_Interfaces_v1.8',
            createdAt: at(-5, 2),
            dueDate: on(8),
            notifications: 0,
          },
          {
            id: 't4',
            type: 'comment',
            code: 'LLA-FUI-004',
            title: 'Resolve LLA-1-T-3-C-2',
            source: { taskId: 't3', conversationId: 'c2' },
            description: '',
            assigneeId: 'maria',
            status: 'In progress',
            fileName: 'FlightControlUnit_Interfaces_v1.8',
            createdAt: at(-1),
            comments: null,
            notifications: 3,
            comment: {
              authorId: 'john',
              postedAt: at(-1, -2),
              text: 'The thrust command message is listed at 50 Hz here but 25 Hz in the propulsion controller spec. One of them needs to change before CDR.',
            },
          },
          {
            id: 't5',
            type: 'comment',
            code: 'LLA-FUI-005',
            title: 'Resolve LLA-1-T-1-C-7',
            source: { taskId: 't1', conversationId: 'c7' },
            description: '',
            assigneeId: 'keiko',
            status: 'Not started',
            fileName: 'Avionics_FlightComputer_v3.2',
            createdAt: at(-1, 3),
            comments: null,
            notifications: 1,
            comment: {
              authorId: 'daisy',
              postedAt: at(-1, 1),
              text: 'Is the watchdog timeout long enough to cover the worst-case boot time after a switchover?',
            },
          },
        ],
      },
      {
        id: 'rev-83',
        number: 83,
        code: 'TCS',
        type: 'Static Review',
        status: 'draft',
        name: 'Thermal Control System CDR',
        ...draftExample({ at, on }),
        createdBy: 'maria',
        createdAt: at(-1),
        modifiedBy: 'maria',
        modifiedAt: at(-1, 0.6),
        tasks: [],
      },
    ],
  };
  return { ...state, reviews: state.reviews.map(withConversations) };
}
