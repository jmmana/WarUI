import { selectStateMatrix } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F18',
  'Variant x state matrix',
  'Every variant against every state.',
  {
    attributes: [['label', 'Variant x state matrix']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const cells = selectStateMatrix(['outlined', 'filled', 'ghost']);
        return `${cells.length} cells, ${cells
          .filter((c) => c.state === 'error')
          .map((c) => c.variant)
          .join('/')} in error`;
      })(),
  },
);
