import type { WarPivotGridStateEnvelope } from './pivot-state-types.js';

// views

export interface WarPivotGridView {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  state: WarPivotGridStateEnvelope;
}


export interface WarPivotGridViewBundle {
  schemaVersion: number;
  component: string;
  views: WarPivotGridView[];
}


let viewSeq = 0;

export const newViewId = (): string =>
  `v_${Date.now().toString(36)}${(viewSeq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;


export function sortViews(
  list: readonly WarPivotGridView[],
): WarPivotGridView[] {
  return [...list].sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name),
  );
}


/** `View` then `View (2)`, `View (3)` among `taken`. */
export function uniqueName(name: string, taken: readonly string[]): string {
  if (!taken.includes(name)) return name;
  let n = 2;
  while (taken.includes(`${name} (${n})`)) n++;
  return `${name} (${n})`;
}
