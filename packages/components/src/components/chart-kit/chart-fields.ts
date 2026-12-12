/** Reading values out of records. Light: no element, no styles. */
import { readPoints } from '../sparkline/sparkline-core.js';

/** A finite number from a number or numeric string in any digits, else `null`. */
export const toNumber = (value: unknown): number | null =>
  readPoints([value])[0]!.y;

export const field = (record: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown> | undefined)?.[key],
      record,
    );
