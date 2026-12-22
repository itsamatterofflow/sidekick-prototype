import * as defaultState from './default.js';
import * as empty from './empty.js';

const STATES = { default: defaultState, empty };
export const SEED_STATES = Object.keys(STATES);
export const SEED_LABELS = { default: 'Draft + published review', empty: 'No reviews' };
export const buildSeed = (state, now) => STATES[state].build(now);
