import { selectGridMove } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F25',
  'Full custom UI escape hatch: non-list layouts',
  'Grid navigation by columns.',
  {
    attributes: [['label', 'Full custom UI escape hatch: non-list layouts']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        ['ArrowRight', 'ArrowDown', 'ArrowUp', 'ArrowLeft'].map((k) =>
          selectGridMove(4, k, 3, 9),
        ),
      ),
  },
);
