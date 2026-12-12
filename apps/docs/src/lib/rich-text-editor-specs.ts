import { richTextDemo, type RichTextScenario } from './rich-text-editor-kit.js';
import type { Example } from './examples.js';
import { richTextSpecsA01 } from './rich-text-editor-specs-a01.js';
import { richTextSpecsA02 } from './rich-text-editor-specs-a02.js';
import { richTextScenariosA02 } from './rich-text-editor-scenarios-a02.js';

/** Title, expected behaviour and an optional scenario of one RICH feature ID. */
export type RichTextSpec = readonly [
  title: string,
  description: string,
  scenario?: RichTextScenario,
];

const specs: Record<string, RichTextSpec> = {
  ...richTextSpecsA01,
  ...richTextSpecsA02,
};
const scenarios: Record<string, RichTextScenario> = {
  ...richTextScenariosA02,
};

/** The live example of one RICH feature ID. */
export function richTextEditorExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No WarRichTextEditor spec for ${id}`);
  return richTextDemo(id, spec[0], spec[1], spec[2] ?? scenarios[id]);
}

export const richTextSpecIds = (): string[] => Object.keys(specs);
