import { selectRenderServer, selectHydrationMatches } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F11',
  'Hydration without mismatch',
  'Client markup equals server markup.',
  {
    attributes: [['label', 'Hydration without mismatch']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const p = {
          id: 'x',
          label: 'City',
          options: [{ value: 'a', label: 'Alpha' }],
          value: 'a',
        };
        return String(
          selectHydrationMatches(selectRenderServer(p), selectRenderServer(p)),
        );
      })(),
  },
);
