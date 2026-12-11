import { selectCreateCore, selectBindModel } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F04',
  'Vue adapter with v-model',
  'modelValue in, update:modelValue out.',
  {
    attributes: [['label', 'Vue adapter with v-model']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateCore({ options: ['a', 'b'], getValue: (o) => o });
        const out: string[] = [];
        selectBindModel(c, (e, v) => out.push(`${e}=${String(v)}`));
        c.select(0);
        return out.join();
      })(),
  },
);
