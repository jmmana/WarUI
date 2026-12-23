import { devWarn } from '../../base/dev-warn.js';

/** @exception sync-public-contract: run by the `checked` and `indeterminate` setters. */
export const booleanValue = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined || value === '' || value === 0)
    return false;
  if (value === 'false' || value === '0') return false;
  if (typeof value === 'string' || typeof value === 'number')
    return Boolean(value);
  devWarn(
    'war-checkbox',
    'checked values should be boolean, string, or number; coercing to boolean.',
  );
  return Boolean(value);
};
