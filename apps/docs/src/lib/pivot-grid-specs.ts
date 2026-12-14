import { pivotGridDemo, type PivotScenario } from './pivot-grid-kit.js';
import type { Example } from './examples.js';

export type PivotSpec = readonly [
  title: string,
  description: string,
  scenario?: PivotScenario,
];

const modules = import.meta.glob<Record<string, Record<string, PivotSpec>>>(
  './pivot-grid-specs-a*.ts',
  { eager: true },
);

const specs: Record<string, PivotSpec> = Object.assign(
  {},
  ...Object.values(modules).flatMap((module) => Object.values(module)),
);

/** The live example of one PIVO feature ID. */
export function pivotGridExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No PivotGrid spec for ${id}`);
  return pivotGridDemo(id, spec[0], spec[1], spec[2]);
}
