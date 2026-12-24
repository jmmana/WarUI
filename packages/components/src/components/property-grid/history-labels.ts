/** What a step is called and when it was made. */
import { getPathDescriptor } from './host-descriptors.js';
import type { Edit } from './grid-state.js';
import { formatName } from './property-infer.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const labels = new WeakMap<readonly Edit[], string>();
const times = new WeakMap<readonly Edit[], number>();

/** What a step is called: the words it was given, else its properties. */
export const formatStep = (
  host: WarPropertyGrid,
  edits: readonly Edit[],
): string =>
  labels.get(edits) ??
  [
    ...new Set(
      edits.map(
        ({ path }) =>
          getPathDescriptor(host, path).label ?? formatName(path.at(-1)!),
      ),
    ),
  ].join(', ');

/** The words a step was given; nothing when its name is its properties. */
export const getLabel = (edits: readonly Edit[]): string | undefined =>
  labels.get(edits);

/** Gives a step its name. */
export function setLabel(edits: readonly Edit[], label: string): void {
  labels.set(edits, label);
}

/** When the step was last added to. */
export const getStepTime = (edits: readonly Edit[]): number =>
  times.get(edits) ?? 0;

/** Stamps a step with the time of now. */
export function setStepTime(edits: readonly Edit[], time = Date.now()): void {
  times.set(edits, time);
}
