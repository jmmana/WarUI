import { selectEntryCost, selectEntryPoints } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F14',
  'Tree-shakable ESM builds and bundle explorer',
  'Cost of each entry point; features are separate.',
  {
    attributes: [['label', 'Tree-shakable ESM builds and bundle explorer']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectEntryCost(['core']),
        selectEntryCost(['core', 'virtual', 'async']),
      ]),
  },
);
