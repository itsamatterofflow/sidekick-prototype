// Spider diagrams shown on the task page. Figma uses one exported image ("spider Patriot
// Scenario"); here each diagram is data, so its entities can be selected and commented on.
// 18 nodes, clockwise from the top left ("Initiate Track" in the frame).
const DIAGRAMS = {
  Avionics_FlightComputer: {
    title: 'Flight Computer',
    nodes:
      'Star Tracker|Inertial Unit|Sensor Bus|Watchdog Timer|Health Monitor|Clock Sync|Flight Computer A|Flight Computer B|Failover Logic|Cross-Strap Switch|Memory Scrubber|Boot Loader|Telemetry|Command Handler|Data Bus Unit|Power Supply A|Power Supply B|Landing Radar',
  },
  Avionics_PowerBudget: {
    title: 'Power Budget',
    nodes:
      'Solar Array|Battery Pack|Charge Control|Main Bus|Power Switching|Landing Radar|Flight Computers|Inertial Unit|Star Tracker|S-Band Radio|Heater Circuits|Camera|Lidar|Valve Drivers|Engine Control|Data Recorder|Lighting|Reserve Margin',
  },
  FlightControlUnit_Interfaces: {
    title: 'Guidance Interfaces',
    nodes:
      'Attitude Command|Gimbal Angle|Thrust Command|Throttle Status|Valve State|Chamber Pressure|Tank Pressure|Engine Arm|Engine Cutoff|Fault Report|Heartbeat|Time Sync|Mode Request|Mode Status|Propellant Level|Slew Rate|Test Command|Abort Signal',
  },
  FeedSystem_Regulators: {
    title: 'Feed System Regulators',
    nodes:
      'Helium Tank|Relief Valve|Isolation Valve|Filter|Primary Regulator|Backup Regulator|Pressure Sensor A|Pressure Sensor B|Check Valve|Fuel Tank|Oxidizer Tank|Fill Port|Vent Valve|Flow Meter|Line Heater|Burst Disk|Service Valve|Manifold',
  },
  FeedSystem_Pressurization: {
    title: 'Pressurization Sequence',
    nodes:
      'Start|Valve Check|Open Isolation|Pressurize Fuel|Pressurize Oxidizer|Hold|Monitor|Repressurize|Leak Check|Ready|Engine Start|Blowdown|Vent|Safe Hold|Fault Response|Shutdown|Purge|Complete',
  },
};

// Published drafts and any task without its own diagram.
const FALLBACK =
  'Monitor Sensors|Command Actuators|Detect Faults|Log Events|Manage Power|Flight Computer|Pressure Sensor|Isolation Valve|Heater Controller|Wiring Harness|Data Bus Unit|Power Interface|Data Interface|Mechanical Mount|Thermal Interface|Mass Limit|Vibration Limit|EMI Limit';

/** { title, center, nodes: [{ id, label }] } for a task. */
export function diagramFor(task) {
  const key = Object.keys(DIAGRAMS).find((k) => task.fileName?.startsWith(k));
  const d = DIAGRAMS[key] || { title: task.fileName || task.title, nodes: FALLBACK };
  return {
    title: d.title,
    center: { id: 'n0', label: d.title },
    nodes: d.nodes.split('|').map((label, i) => ({ id: `n${i + 1}`, label })),
  };
}

export const entityLabel = (task, id) => {
  const d = diagramFor(task);
  return [d.center, ...d.nodes].find((n) => n.id === id)?.label || '';
};
