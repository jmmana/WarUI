import { selectValidateProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F22',
  'Runtime prop schema validation',
  'Range, type and conflict checks.',
  {
    attributes: [['label', 'Runtime prop schema validation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectValidateProps(
          {
            max: {
              type: 'number',
              min: 1,
              max: 5,
              conflictsWith: ['unlimited'],
            },
            unlimited: { type: 'boolean' },
          },
          { max: 9, unlimited: true, foo: 1 },
        ),
      ),
  },
);
