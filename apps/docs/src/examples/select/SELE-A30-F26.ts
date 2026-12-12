import { isSelectServer } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F26',
  'SSR-safe state restoration',
  'Restoration waits until a DOM exists.',
  {
    attributes: [['label', 'SSR-safe state restoration']],
    options: ['One', 'Two', 'Three'],
    state: () => `'server: ' + String(isSelectServer())`,
  },
);
