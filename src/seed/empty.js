// "empty" demo state: a new workspace with no reviews yet.
import { PEOPLE } from './people.js';

export const build = () => ({ currentUserId: 'maria', people: PEOPLE, reviews: [] });
