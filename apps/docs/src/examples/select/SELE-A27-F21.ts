import { selectBrowserMatrix } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F21',
  'Cross-browser support matrix with live status',
  'Engines, platforms and shared suites.',
  {
    attributes: [['label', 'Cross-browser support matrix with live status']],
    options: ['One', 'Two', 'Three'],
    state: () => JSON.stringify(selectBrowserMatrix),
  },
);
