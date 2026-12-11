import { selectCollection } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F13',
  'Collection API: data items vs JSX children',
  'Both sources become one collection.',
  {
    attributes: [['label', 'Collection API: data items vs JSX children']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectCollection(
          { items: [{ id: 1, n: 'A' }] },
          (x) => String(x.id),
          (x) => x.n,
        ).entries,
        selectCollection({ children: [{ value: 'b', label: 'B' }] }).entries,
      ]),
  },
);
