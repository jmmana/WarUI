import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f11.js';
import code from './_element/a15-f11.ts?raw';

export default {
  featureId: 'GRID-A15-F11',
  title: 'Angular validators adapter',
  description: 'Reuse Angular ValidatorFn and AsyncValidatorFn in grid cells.',
  expectedBehavior:
    'An invalid email or IBAN-like code is refused with the message of its Angular error key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'WarNgValidationAdapter',
      description: 'In @warlockcode/warui-angular/validators.',
    },
    {
      kind: 'Function',
      name: 'validatorsFromControls',
      description: 'The same adapter without Angular, from the core.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
