import { restoreSelectSelection } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F13',
  'Stale restored value policy',
  'A restored value missing from the options is kept or cleared.',
  {
    attributes: [['label', 'Stale restored value policy']],
    options: ['One', 'Two', 'Three'],
    state: () => `JSON.stringify(restoreSelectSelection('zz', ['a'], 'clear'))`,
  },
);
