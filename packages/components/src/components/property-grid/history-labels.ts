/** What a step is called and when it was made. */
import type { Edit } from './grid-state.js';
import { formatName } from './property-infer.js';

const labels = new WeakMap<readonly Edit[], string>();
const times = new WeakMap<readonly Edit[], number>();

/** What a step is called: the words it was given, else the properties. */
export const formatStep = (edits: readonly Edit[]): string =>
  labels.get(edits) ??
  [...new Set(edits.map((edit) => formatName(edit.path.at(-1)!)))].join(', ');

/** Gives a step its name. */
export function setLabel(edits: readonly Edit[], label: string): void {
  labels.set(edits, label);
}

/** When the step was last added to. */
export const getStepTime = (edits: readonly Edit[]): number =>
  times.get(edits) ?? 0;

/** Stamps a step with the time of now. */
export function setStepTime(edits: readonly Edit[]): void {
  times.set(edits, Date.now());
}
