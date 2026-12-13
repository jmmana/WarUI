import { selectFilterStrategies } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F14',
  'Pluggable filter strategy',
  'Four built-in strategies with match ranges.',
  {
    attributes: [['label', 'Pluggable filter strategy']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        Object.entries(selectFilterStrategies).map(([name, f]) => [
          name,
          f('Árbol Nuevo', 'arb'),
        ]),
      ),
  },
);
