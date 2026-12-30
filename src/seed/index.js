import * as defaultState from './default.js';
import * as blank from './blankDraft.js';
import * as empty from './empty.js';

const STATES = { default: defaultState, blank, empty };
export const SEED_STATES = Object.keys(STATES);
export const SEED_LABELS = {
  default: 'Example draft + published reviews',
  blank: 'Blank draft + published reviews',
  empty: 'No reviews',
};
export const buildSeed = (state, now) => STATES[state].build(now);
