import { selectLazyIndex } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F24',
  'Large source normalization performance',
  'Index built in chunks; only needed chunks are processed.',
  {
    attributes: [['label', 'Large source normalization performance']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const l = selectLazyIndex(
          Array.from({ length: 100000 }, (_, i) => i),
          String,
          5000,
        );
        l.find('7000');
        return `built ${l.built} of 100000 after one lookup`;
      })(),
  },
);
