import { selectCreateCore, selectBindValue } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F06',
  'Svelte adapter with bind:value',
  'A getter and setter pair for two-way binding.',
  {
    attributes: [['label', 'Svelte adapter with bind:value']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const [get, set] = selectBindValue(
          selectCreateCore({ options: ['a'], getValue: (o) => o }),
        );
        set('a');
        return String(get());
      })(),
  },
);
