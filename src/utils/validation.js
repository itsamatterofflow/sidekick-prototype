// Review Details validation (not designed in Figma: messages follow the library's inline
// error pattern from the Login error state). Pure functions so they can be unit-tested.

export const REVIEW_NAME_MAX = 120;
export const REQUIRED_FIELDS = ['name', 'leadIds', 'lockingDate', 'closingDate'];

/**
 * @param {object} v review values
 * @param {string} today 'yyyy-mm-dd'
 * @returns {Record<string,string>} field → message (empty object when valid)
 */
export function validateReview(v, today) {
  const e = {};
  const name = (v.name || '').trim();
  if (!name) e.name = 'Enter a review name.';
  else if (name.length > REVIEW_NAME_MAX)
    e.name = `Use ${REVIEW_NAME_MAX} characters or fewer (${name.length} now).`;

  if (!v.leadIds?.length) e.leadIds = 'Choose at least one lead.';

  if (!v.lockingDate) e.lockingDate = 'Choose a locking date.';
  else if (v.lockingDate < today) e.lockingDate = 'Choose today or a later date.';

  if (!v.closingDate) e.closingDate = 'Choose a closing date.';
  else if (v.lockingDate && v.closingDate < v.lockingDate)
    e.closingDate = 'Choose a date on or after the locking date.';

  return e;
}
