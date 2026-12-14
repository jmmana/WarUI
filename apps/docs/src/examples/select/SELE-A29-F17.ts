import { guardedSelectLoad } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F17',
  'Resilient Async Loading: Errors, Timeouts and Stale Responses',
  'Loads time out, abort and ignore late results.',
  {
    attributes: [
      [
        'label',
        'Resilient Async Loading: Errors, Timeouts and Stale Responses',
      ],
    ],
    options: ['One', 'Two', 'Three'],
    state: () => `typeof guardedSelectLoad`,
  },
);
