import {
  transferListDemo,
  type TransferScenario,
} from './transfer-list-kit.js';
import type { Example } from './examples.js';
import { transferSpecsA01 } from './transfer-list-specs-a01.js';
import { transferSpecsA02 } from './transfer-list-specs-a02.js';
import { transferSpecsA03 } from './transfer-list-specs-a03.js';
import { transferSpecsA04 } from './transfer-list-specs-a04.js';
import { transferSpecsA05 } from './transfer-list-specs-a05.js';
import { transferSpecsA06 } from './transfer-list-specs-a06.js';
import { transferSpecsA07 } from './transfer-list-specs-a07.js';
import { transferSpecsA08 } from './transfer-list-specs-a08.js';
import { transferSpecsA09 } from './transfer-list-specs-a09.js';
import { transferSpecsA10 } from './transfer-list-specs-a10.js';
import { transferSpecsA11 } from './transfer-list-specs-a11.js';
import { transferSpecsA12 } from './transfer-list-specs-a12.js';
import { transferSpecsA13 } from './transfer-list-specs-a13.js';
export type TransferSpec = readonly [
  title: string,
  description: string,
  scenario?: TransferScenario,
];

const specs: Record<string, TransferSpec> = {
  ...transferSpecsA01,
  ...transferSpecsA02,
  ...transferSpecsA03,
  ...transferSpecsA04,
  ...transferSpecsA05,
  ...transferSpecsA06,
  ...transferSpecsA07,
  ...transferSpecsA08,
  ...transferSpecsA09,
  ...transferSpecsA10,
  ...transferSpecsA11,
  ...transferSpecsA12,
  ...transferSpecsA13,
};

/** The live example of one TRAN feature ID. */
export function transferListExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No TransferList spec for ${id}`);
  return transferListDemo(id, spec[0], spec[1], spec[2]);
}
