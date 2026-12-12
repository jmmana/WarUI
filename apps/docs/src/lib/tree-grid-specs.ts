import { treeGridDemo, type TreeScenario } from './tree-grid-kit.js';
import type { Example } from './examples.js';
import { treeSpecsA01 } from './tree-grid-specs-a01.js';

export type TreeSpec = readonly [
  title: string,
  description: string,
  scenario?: TreeScenario,
];

const specs: Record<string, TreeSpec> = {
  ...treeSpecsA01,
};

/** The live example of one TREE feature ID. */
export function treeGridExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No TreeGrid spec for ${id}`);
  return treeGridDemo(id, spec[0], spec[1], spec[2]);
}
