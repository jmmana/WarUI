/** The metadata shown in the info panel; only the panels feature reads it. */
import { type WarImageMetadata, privateFields } from './image-tools.js';

/** Keeps the wanted fields, and drops private ones when asked. */
export function getPickedMetadata(
  meta: WarImageMetadata,
  fields: readonly string[],
  hidePrivate: boolean,
): [string, string][] {
  return Object.entries(meta)
    .filter(
      ([key, value]) =>
        value !== undefined &&
        (!fields.length || fields.includes(key)) &&
        !(hidePrivate && (privateFields as readonly string[]).includes(key)),
    )
    .map(([key, value]) => [key, String(value)]);
}
