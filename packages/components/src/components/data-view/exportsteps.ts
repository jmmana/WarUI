/** Writing a big file in one go, or in slices that let the page draw and take input. */
import { createPause } from './exportstream.js';
import type { ExportTable, WarDataViewExporter } from './exportdata-csv.js';

export type WarDataViewSteps<T> = Generator<undefined, T, undefined>;

/** The built-in exporters that can also write in slices. */
export const slicedExporters = new WeakMap<
  WarDataViewExporter,
  (table: ExportTable) => WarDataViewSteps<ReturnType<WarDataViewExporter>>
>();

/** Rows handled between two chances to pause. */
export const STEP_ROWS = 200;
/** How long slices run before the page gets a turn. */
const TURN_MS = 12;

/** All the steps at once. */
export function handleSteps<T>(steps: WarDataViewSteps<T>): T {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** The steps with a pause whenever a turn is used up; `check` throws to give up. */
export async function handleSlicedSteps<T>(steps: WarDataViewSteps<T>, check: () => void): Promise<T> {
  let began = performance.now();
  for (;;) {
    check();
    const step = steps.next();
    if (step.done) return step.value;
    if (performance.now() - began < TURN_MS) continue;
    await createPause();
    began = performance.now();
  }
}

/** `items.map(map)`, a few rows at a time. */
export function* createMappedSteps<T, R>(items: T[], map: (item: T, index: number) => R): WarDataViewSteps<R[]> {
  const out: R[] = [];
  for (let index = 0; index < items.length; index++) {
    out.push(map(items[index]!, index));
    if (index % STEP_ROWS === STEP_ROWS - 1) yield;
  }
  return out;
}
