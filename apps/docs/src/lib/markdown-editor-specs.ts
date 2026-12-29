import {
  markdownEditorDemo,
  type MarkdownEditorScenario,
} from './markdown-editor-kit.js';
import type { Example } from './examples.js';
import { markdownSpecsA01 } from './markdown-editor-specs-a01.js';
import { markdownSpecsA02 } from './markdown-editor-specs-a02.js';
import { markdownSpecsA03 } from './markdown-editor-specs-a03.js';
import { markdownSpecsA10 } from './markdown-editor-specs-a10.js';
import { markdownSpecsA16 } from './markdown-editor-specs-a16.js';
import { markdownSpecsA22 } from './markdown-editor-specs-a22.js';
import { markdownSpecsA19 } from './markdown-editor-specs-a19.js';
import { markdownSpecsA27 } from './markdown-editor-specs-a27.js';

export type MarkdownSpec = readonly [
  title: string,
  description: string,
  scenario?: MarkdownEditorScenario,
];

const specs: Record<string, MarkdownSpec> = {
  ...markdownSpecsA01,
  ...markdownSpecsA02,
  ...markdownSpecsA03,
  ...markdownSpecsA10,
  ...markdownSpecsA16,
  ...markdownSpecsA22,
  ...markdownSpecsA19,
  ...markdownSpecsA27,
};

/** The live example of one MARK feature ID. */
export function markdownEditorExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No MarkdownEditor spec for ${id}`);
  return markdownEditorDemo(id, spec[0], spec[1], spec[2]);
}
