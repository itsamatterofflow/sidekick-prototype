// Mock GENESYS repository for the Digital Review Package builder (Figma 5623:388655 uses
// "Folder Name" / "Lorem Ipsum Project" / "Entity" placeholders; these are a consistent
// aerospace story instead). Read-only, so it isn't stored in localStorage.

export const REPOSITORY = [
  {
    id: 'f-lunar',
    name: 'Lunar Programs',
    projects: [
      { id: 'p-lla', name: 'Lunar Lander Avionics', code: 'LLA' },
      { id: 'p-lgw', name: 'Lunar Gateway Docking', code: 'LGD' },
    ],
  },
  {
    id: 'f-prop',
    name: 'Propulsion',
    projects: [
      { id: 'p-pfs', name: 'Propulsion Feed System', code: 'PFS' },
      { id: 'p-rcs', name: 'Reaction Control System', code: 'RCS' },
    ],
  },
  {
    id: 'f-thermal',
    name: 'Thermal',
    projects: [
      { id: 'p-tcs', name: 'Thermal Control System', code: 'TCS' },
      { id: 'p-rad', name: 'Deployable Radiator Panels', code: 'DRP' },
    ],
  },
  {
    id: 'f-ground',
    name: 'Ground Systems',
    projects: [
      { id: 'p-gse', name: 'Ground Support Equipment', code: 'GSE' },
      { id: 'p-mcs', name: 'Mission Control Software', code: 'MCS' },
    ],
  },
  {
    id: 'f-restricted',
    name: 'Partner Programs',
    projects: [{ id: 'p-cpl', name: 'Partner Payload Interface', code: 'PPI', restricted: true }],
  },
  {
    id: 'f-archive',
    name: 'Archive',
    projects: [{ id: 'p-ahs', name: 'Heritage Lander Study', code: 'HLS' }],
  },
];

export const projectById = (id) =>
  REPOSITORY.flatMap((f) => f.projects).find((p) => p.id === id) || null;

const CLASSES = [
  {
    key: 'req',
    name: 'Requirements',
    items: [
      'Maintain operating temperature range',
      'Survive launch vibration loads',
      'Report health telemetry at 1 Hz',
      'Tolerate a single-point failure',
      'Limit mass to allocation',
      'Operate from 28 V bus',
      'Meet EMI/EMC limits',
    ],
  },
  {
    key: 'fn',
    name: 'Functions',
    items: [
      'Monitor sensor inputs',
      'Command actuators',
      'Detect and isolate faults',
      'Log mission events',
      'Manage power modes',
    ],
  },
  {
    key: 'cmp',
    name: 'Components',
    items: [
      'Flight computer',
      'Pressure transducer',
      'Isolation valve',
      'Heater controller',
      'Wiring harness',
      'Data bus interface unit',
    ],
  },
  {
    key: 'ifc',
    name: 'Interfaces',
    items: ['Power interface', 'Data interface', 'Mechanical mount', 'Thermal interface'],
  },
];

const VIEWS = [
  {
    key: 'tbl',
    name: 'Table Definitions',
    items: ['Requirements Traceability', 'Verification Matrix', 'Parts List'],
  },
  {
    key: 'mtx',
    name: 'Matrix Definitions',
    items: ['Functions × Components', 'Interfaces × Components'],
  },
];

// Model tree for one project: class folders (Classic mode) and independent views.
export function projectModel(projectId) {
  const p = projectById(projectId);
  if (!p) return null;
  const folder = (group, c) => ({
    id: `${p.id}:${c.key}`,
    label: c.name,
    icon: 'folder',
    group,
    entities: c.items.map((name, i) => ({
      id: `${p.id}:${c.key}:${i + 1}`,
      label: `${p.code}-${c.key.toUpperCase()}-${i + 1} ${name}`,
    })),
  });
  return {
    id: p.id,
    label: p.name,
    groups: [
      {
        id: `${p.id}:classes`,
        label: 'Class Folders',
        icon: 'filter',
        folders: CLASSES.map((c) => folder('classes', c)),
      },
      {
        id: `${p.id}:views`,
        label: 'Independent Views',
        icon: 'table',
        folders: VIEWS.map((v) => folder('views', v)),
      },
    ],
  };
}

export function entityById(id) {
  const [pid, key] = id.split(':');
  const folder = projectModel(pid)
    ?.groups.flatMap((g) => g.folders)
    .find((f) => f.id === `${pid}:${key}`);
  return folder?.entities.find((e) => e.id === id) || null;
}
