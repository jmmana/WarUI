/** Paths of the edited objects; reading and writing live in `base/object-path`. */
import { parseKeys } from '../../base/object-path.js';
import type { WarPropertyPath } from './property-grid-types.js';

export {
  createCopy,
  createSnapshot,
  getKey,
  getPath,
  isEditableObject,
  isEqual,
  isObjectLike,
  isSafeKey,
  setPath,
} from '../../base/object-path.js';

/** A path from dot notation or from a list of keys; undefined when unsafe. */
export const parsePath = (
  path: string | WarPropertyPath,
): string[] | undefined =>
  parseKeys(typeof path === 'string' ? path.split('.') : path);
