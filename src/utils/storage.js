// All prototype data lives in localStorage behind this module. Calls that would hit a server
// are async with a short fake delay so loading states are visible.
import { buildSeed, SEED_STATES } from '../seed/index.js';

const PREFIX = 'sidekick:';
const DATA_VERSION = 3; // 2: leadIds; 3: work-item fields on tasks (Home) // bump when the data shape changes; old data is re-seeded

export const KEYS = {
  data: 'data',
  session: 'session',
  theme: 'theme',
  homeView: 'home-view',
  facets: 'facets',
};

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('sidekick:storage', { detail: { key } }));
}

export const delay = (min = 600, max = 1200) =>
  new Promise((r) => setTimeout(r, min + Math.random() * (max - min)));

// ---------- data ----------
function data() {
  let d = read(KEYS.data);
  if (!d || d.version !== DATA_VERSION) {
    d = { version: DATA_VERSION, state: 'default', ...buildSeed('default', new Date()) };
    write(KEYS.data, d);
  }
  return d;
}
const saveData = (d) => write(KEYS.data, d);

export function seed(state = 'default') {
  if (!SEED_STATES.includes(state)) throw new Error(`Unknown seed state "${state}"`);
  saveData({ version: DATA_VERSION, state, ...buildSeed(state, new Date()) });
}

export function reset() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
  seed('default');
}

export const currentState = () => data().state;
export const people = () => data().people;
export const personById = (id) => data().people.find((p) => p.id === id) || null;
export const currentUser = () => personById(data().currentUserId);

// ---------- reviews ----------
export const reviews = {
  list: () => [...data().reviews].sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt)),
  get: (id) => data().reviews.find((r) => r.id === id) || null,

  /** Same as list, with a short fake delay (loading state). */
  async loadAll() {
    await delay(250, 500);
    return reviews.list();
  },

  /** Same as get, with a short fake delay so screens show their loading state. */
  async load(id) {
    await delay(250, 500);
    return reviews.get(id);
  },

  async createDraft() {
    await delay(300, 600);
    const d = data();
    const me = d.currentUserId;
    const now = new Date().toISOString();
    const nextNumber = Math.max(0, ...d.reviews.map((r) => r.number)) + 1;
    const review = {
      id: `rev-${nextNumber}`,
      number: nextNumber,
      code: 'REV' + nextNumber,
      type: 'Static Review',
      status: 'draft',
      name: '',
      leadIds: [],
      lockingDate: '',
      closingDate: '',
      purpose: '',
      description: '',
      guidance: '',
      createdBy: me,
      createdAt: now,
      modifiedBy: me,
      modifiedAt: now,
      tasks: [],
    };
    saveData({ ...d, reviews: [...d.reviews, review] });
    return review;
  },

  /** Saves draft edits immediately (autosave); no delay. */
  update(id, patch) {
    const d = data();
    const now = new Date().toISOString();
    let updated = null;
    const list = d.reviews.map((r) => {
      if (r.id !== id) return r;
      updated = { ...r, ...patch, modifiedBy: d.currentUserId, modifiedAt: now };
      return updated;
    });
    saveData({ ...d, reviews: list });
    return updated;
  },

  async setReviewState(id, reviewState) {
    await delay(200, 400);
    return reviews.update(id, { reviewState });
  },

  // Digital Review Package (builder 5623:388655): { phase: 'projects' | 'content',
  // projectIds, projectsSavedAt, content: { [projectId]: { entityIds, savedAt } }, complete }.
  async savePackage(id, patch) {
    await delay(500, 900);
    const prev = reviews.get(id)?.package || { phase: 'projects', projectIds: [], content: {} };
    return reviews.update(id, { package: { ...prev, ...patch } });
  },

  async unpublish(id) {
    await delay(300, 600);
    return reviews.update(id, { status: 'draft', reviewState: undefined });
  },

  async publish(id) {
    await delay();
    return reviews.update(id, { status: 'published', reviewState: 'Accepting Comments' });
  },
};

// ---------- session (fake auth) ----------
export const DEMO_LOGIN = { username: 'admin', password: 'sidekick' };

export const session = {
  get: () => read(KEYS.session),
  async signIn(username, password) {
    await delay();
    if (username.trim().toLowerCase() !== DEMO_LOGIN.username || password !== DEMO_LOGIN.password)
      return { ok: false };
    const s = { userId: data().currentUserId, signedInAt: new Date().toISOString() };
    write(KEYS.session, s);
    return { ok: true, session: s };
  },
  // Dev/QA only: start a session without the form or the delay.
  start() {
    write(KEYS.session, { userId: data().currentUserId, signedInAt: new Date().toISOString() });
  },
  signOut() {
    localStorage.removeItem(PREFIX + KEYS.session);
    window.dispatchEvent(new CustomEvent('sidekick:storage', { detail: { key: KEYS.session } }));
  },
};
