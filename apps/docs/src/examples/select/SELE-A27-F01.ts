import { selectTestIdParts, selectTestId } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F01',
  'Stable data-testid conventions on every part',
  'A versioned set of testids for each structural part.',
  {
    attributes: [['label', 'Stable data-testid conventions on every part']],
    options: ['One', 'Two', 'Three'],
    state: () => JSON.stringify(selectTestIdParts.map((p) => selectTestId(p))),
  },
);
