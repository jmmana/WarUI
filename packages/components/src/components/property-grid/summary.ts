/** The text a row of an object or an array item shows, from its parts. */
import { isObjectLike } from './object-path.js';
import { formatScalar } from './property-infer.js';

/** Fills `{key}` with that part of the value. */
export function formatSummary(
  template: string | ((value: never, index: number) => string),
  value: unknown,
  index = 0,
): string {
  if (typeof template === 'function')
    try {
      return template(value as never, index);
    } catch {
      return '';
    }
  if (!isObjectLike(value)) return '';
  const parts = value as Readonly<Record<string, unknown>>;
  return template.replace(/\{([^{}]+)\}/g, (_, key: string) =>
    formatScalar(parts[key]),
  );
}
