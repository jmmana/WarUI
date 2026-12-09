import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a13-f01.js';
import code from './_element/a13-f01.ts?raw';

export default {
  featureId: 'GRID-A13-F01',
  title: 'Opt-in formula support',
  description: 'Budget grid whose Total column holds formulas such as =B1*C1.',
  expectedBehavior:
    'Total cells show computed numbers. Double click one to edit its formula. Unchecked, the cells show the literal text.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'formulas',
      type: 'boolean | WarGridFormulaOptions',
      description:
        'Calculates cells starting with =. The engine loads on demand and never runs cell text as code.',
    },
    {
      kind: 'Option',
      name: 'formulas.columns',
      type: 'string[]',
      description:
        'Columns that accept formulas. None by default: other text starting with = stays literal.',
    },
    {
      kind: 'Column',
      name: 'allowFormulas',
      type: 'boolean',
      description:
        'Opts one column in. Never set it on columns holding untrusted text.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
