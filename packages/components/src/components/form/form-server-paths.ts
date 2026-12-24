/** How the field names of a server answer are read (FORM-A05-F15). */
import { formatFormPath, parseCanonicalPath } from './form-path.js';

/** Redirects a server message: another path, null to drop it, or nothing. */
export type WarFormServerErrorMapper = (
  path: string,
  message: string,
) => string | null | undefined;

const parsePointer = (pointer: string): string =>
  formatFormPath(
    pointer
      .split('/')
      .slice(1)
      .map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~')),
  );

/**
 * The path of a field from its name in dot (`items.2.name`), bracket
 * (`items[2].name`) or JSON pointer (`/items/2/name`) syntax; '' when unusable.
 */
export function resolveFieldPath(name: string): string {
  const text = name.replace(/^#(?=\/)/, '');
  const path = text.startsWith('/') ? parsePointer(text) : text;
  return (path && parseCanonicalPath(path)) || '';
}
