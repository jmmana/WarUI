import { selectRenderServer } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F10',
  'Server-side rendering of the closed state',
  'HTML with label and aria, no window access.',
  {
    attributes: [['label', 'Server-side rendering of the closed state']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      selectRenderServer({
        id: 'x',
        label: 'City',
        options: [{ value: 'a', label: 'Alpha' }],
        value: 'a',
      }),
  },
);
