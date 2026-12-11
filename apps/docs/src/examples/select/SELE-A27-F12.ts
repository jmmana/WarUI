import { selectFixtures } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F12',
  'Seeded option fixture generator',
  'The same seed always gives the same options.',
  {
    attributes: [['label', 'Seeded option fixture generator']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectFixtures(7, 3, { groups: 2 }),
        JSON.stringify(selectFixtures(7, 3)) ===
          JSON.stringify(selectFixtures(7, 3)),
      ]),
  },
);
