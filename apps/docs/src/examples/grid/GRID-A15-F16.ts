import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f16.js';
import code from './_element/a15-f16.ts?raw';

export default {
  featureId: 'GRID-A15-F16',
  title: 'Validated bulk paste',
  description: 'A pasted block is validated before it is applied.',
  expectedBehavior:
    'The preview lists invalid cells; apply the valid ones, apply all and mark the errors, or cancel. One undo reverts it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.paste.policy',
      description: 'reject, valid, flag or ask.',
    },
    {
      kind: 'Method',
      name: 'changesApi.paste',
      description: 'Pastes text at a cell.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
