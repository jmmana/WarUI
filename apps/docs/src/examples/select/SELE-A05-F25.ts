import { selectSearchKeys, selectFilterKeys } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F25',
  'High-volume filtering performance',
  'Precomputed keys filter 100k labels and report the time.',
  {
    attributes: [['label', 'High-volume filtering performance']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const keys = selectSearchKeys(
          Array.from({ length: 100000 }, (_, i) => `SKU ${i}`),
        );
        const t = performance.now();
        const n = selectFilterKeys(keys, 'sku 99').length;
        return `${n} hits in ${(performance.now() - t).toFixed(1)} ms`;
      })(),
  },
);
