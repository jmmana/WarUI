import { selectValueNotFound } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F11',
  'Dev warning: value not found in options',
  'The string 5 versus number 5 mismatch is explained.',
  {
    attributes: [['label', 'Dev warning: value not found in options']],
    options: ['One', 'Two', 'Three'],
    state: () => String(selectValueNotFound('5', [{ value: 5 }, { value: 6 }])),
  },
);
