import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f09.js';
import code from './_element/a15-f09.ts?raw';

export default {
  featureId: 'GRID-A15-F09',
  title: 'Save policy: block, warn or allow',
  description: 'Decide what saving does while there are issues.',
  expectedBehavior:
    'With block, Save is refused while a quantity is 0. With warn, it asks first. With allow, it saves.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validation.savePolicy',
      description: "'block', 'warn' or 'allow'.",
    },
    {
      kind: 'Property',
      name: 'validation.confirmSave',
      description: 'Asked under the warn policy.',
    },
    {
      kind: 'Method',
      name: 'validationApi.save',
      description: 'Validates, applies the policy and sends the rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
