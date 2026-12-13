import { SelectColumnFilter } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F22',
  'Filter Apply Modes',
  'Instant filters apply on each change; apply mode waits for Apply.',
  {
    attributes: [['label', 'Filter Apply Modes']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const f = new SelectColumnFilter('apply');
        f.toggle('a');
        const before = f.selected.size;
        f.apply();
        return `before: ${before}, after: ${f.selected.size}`;
      })(),
  },
);
