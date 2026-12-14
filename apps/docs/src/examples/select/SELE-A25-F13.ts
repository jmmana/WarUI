import { selectRenderServer } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F13',
  'Progressive enhancement with native select fallback',
  'A real select element works without JavaScript.',
  {
    attributes: [
      ['label', 'Progressive enhancement with native select fallback'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      selectRenderServer({
        id: 'x',
        label: 'City',
        name: 'city',
        options: [{ value: 'a', label: 'Alpha' }],
        value: 'a',
        native: true,
      }),
  },
);
