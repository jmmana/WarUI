import { selectCreateCore, selectParityMatrix } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F08',
  'Cross-framework parity matrix',
  'One script through six adapters gives identical results.',
  {
    attributes: [['label', 'Cross-framework parity matrix']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const a = () => {
          const c = selectCreateCore({
            options: ['a', 'b'],
            getValue: (o) => o,
          });
          return {
            run: (s: string[]) => (
              s.forEach((i) => c.select(Number(i))),
              String(c.getSnapshot().value)
            ),
          };
        };
        return JSON.stringify(
          selectParityMatrix(
            { react: a, vue: a, angular: a, svelte: a, solid: a, wc: a },
            ['1'],
          ),
        );
      })(),
  },
);
