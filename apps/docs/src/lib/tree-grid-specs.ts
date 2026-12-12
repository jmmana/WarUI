import { treeGridDemo, type TreeScenario } from './tree-grid-kit.js';
import type { Example } from './examples.js';

export type TreeSpec = readonly [
  title: string,
  description: string,
  scenario?: TreeScenario,
];

const modules = import.meta.glob<Record<string, Record<string, TreeSpec>>>(
  './tree-grid-specs-a*.ts',
  { eager: true },
);

const specs: Record<string, TreeSpec> = Object.assign(
  {},
  ...Object.values(modules).flatMap((module) => Object.values(module)),
);

/** The live example of one TREE feature ID. */
export function treeGridExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No TreeGrid spec for ${id}`);
  return treeGridDemo(id, spec[0], spec[1], spec[2]);
}
