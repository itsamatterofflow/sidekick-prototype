// "default" demo state: one draft review in the builder and one published review.
// Dates are built relative to `now` so the demo never looks stale.
import { PEOPLE } from './people.js';

const day = 24 * 60 * 60 * 1000;
const iso = (d) => d.toISOString();
const ymd = (d) => d.toISOString().slice(0, 10);

export function build(now) {
  const t = now.getTime();
  return {
    currentUserId: 'maria',
    people: PEOPLE,
    reviews: [
      {
        id: 'rev-82',
        number: 82,
        type: 'Static Review',
        status: 'published',
        reviewState: 'Accepting Comments',
        name: 'Lunar Lander Avionics PDR',
        leadIds: ['john', 'maria', 'keiko', 'daisy'],
        lockingDate: ymd(new Date(t + 10 * day)),
        closingDate: ymd(new Date(t + 17 * day)),
        purpose:
          'Confirm the avionics architecture for the lunar lander meets the mission requirements before detailed design begins.\n\nReviewers should focus on:\n1. Flight computer redundancy and failover\n2. Power budget across descent and surface phases\n3. Interfaces between the guidance unit and propulsion controller\n\nComments on anything outside this scope are welcome, but please tag them as out of scope.',
        description:
          'This Preliminary Design Review covers the avionics subsystem model (version 3.2) in GENESYS, including the logical architecture, the interface control definitions and the allocated requirements.\n\nThe review package contains the system diagrams, the requirements table and the trade study for the flight computer.',
        guidance:
          'Open each item in the Digital Review Package and leave comments directly on the element you are reviewing.\n\n1. Read the purpose before you start.\n2. Use one comment per issue so each can be tracked.\n3. Mark a task complete once all of its items are reviewed.\n\nThe review locks on the locking date; after that, comments are read-only.',
        createdBy: 'maria',
        createdAt: iso(new Date(t - 6 * day)),
        modifiedBy: 'john',
        modifiedAt: iso(new Date(t - 2 * day)),
        tasks: [
          {
            id: 't1',
            title: 'Review flight computer redundancy',
            assigneeId: 'keiko',
            status: 'In progress',
          },
          {
            id: 't2',
            title: 'Check descent power budget',
            assigneeId: 'john',
            status: 'Not started',
          },
          {
            id: 't3',
            title: 'Verify guidance-to-propulsion interfaces',
            assigneeId: 'daisy',
            status: 'Complete',
          },
        ],
      },
      {
        id: 'rev-83',
        number: 83,
        type: 'Static Review',
        status: 'draft',
        name: 'Thermal Control System CDR',
        leadIds: ['maria'],
        lockingDate: '',
        closingDate: '',
        purpose: '',
        description: '',
        guidance: '',
        createdBy: 'maria',
        createdAt: iso(new Date(t - 1 * day)),
        modifiedBy: 'maria',
        modifiedAt: iso(new Date(t - 1 * day + 38 * 60 * 1000)),
        tasks: [],
      },
    ],
  };
}
