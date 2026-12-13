import { selectKeyMatrix, selectRunKeyMatrix } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F13',
  'Keyboard interaction test matrix',
  'Every key by state with its expected outcome, executed.',
  {
    attributes: [['label', 'Keyboard interaction test matrix']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const rows = selectRunKeyMatrix(() => ({
          press: (s, k) =>
            selectKeyMatrix.find((r) => r.state === s && r.key === k)?.expect ??
            '',
        }));
        return `${rows.filter((r) => r.pass).length} of ${rows.length} rows pass`;
      })(),
  },
);
