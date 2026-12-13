import {
  cascadingSelectDemo,
  type CascadingScenario,
} from './cascading-select-kit.js';
import type { Example } from './examples.js';
import { cascadingSpecsA04 } from './cascading-select-specs-a04.js';
import { cascadingSpecsA05 } from './cascading-select-specs-a05.js';
import { cascadingSpecsA06 } from './cascading-select-specs-a06.js';
import { cascadingSpecsA07 } from './cascading-select-specs-a07.js';
import { cascadingSpecsA08 } from './cascading-select-specs-a08.js';
import { cascadingSpecsA09 } from './cascading-select-specs-a09.js';
import { cascadingSpecsA10 } from './cascading-select-specs-a10.js';
import { cascadingSpecsA11 } from './cascading-select-specs-a11.js';
import { cascadingSpecsA01 } from './cascading-select-specs-a01.js';
import { cascadingSpecsA03 } from './cascading-select-specs-a03.js';
import { cascadingSpecsA02 } from './cascading-select-specs-a02.js';

export type CascadingSpec = readonly [
  title: string,
  description: string,
  scenario?: CascadingScenario,
];

const specs: Record<string, CascadingSpec> = {
  ...cascadingSpecsA01,
  ...cascadingSpecsA11,
  ...cascadingSpecsA10,
  ...cascadingSpecsA09,
  ...cascadingSpecsA08,
  ...cascadingSpecsA07,
  ...cascadingSpecsA06,
  ...cascadingSpecsA05,
  ...cascadingSpecsA04,
  ...cascadingSpecsA02,
  ...cascadingSpecsA03,
};

/** The live example of one CASC feature ID. */
export function cascadingSelectExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No CascadingSelect spec for ${id}`);
  return cascadingSelectDemo(id, spec[0], spec[1], spec[2]);
}
