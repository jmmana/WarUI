import { resolveSelectInBatches } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F17',
  'Batch resolution for multi-select remote values',
  'Unknown ids are resolved in batches of a configurable size.',
  {
    attributes: [['label', 'Batch resolution for multi-select remote values']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'resolveSelectInBatches(ids, 50, fetchBatch) calls fetchBatch once per 50 ids'`,
  },
);
