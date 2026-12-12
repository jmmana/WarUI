import { selectCreateCore, selectValueAccessor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F05',
  'Angular adapter with forms and signals',
  'ControlValueAccessor contract over the core.',
  {
    attributes: [['label', 'Angular adapter with forms and signals']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateCore({ options: ['a', 'b'], getValue: (o) => o });
        const v = selectValueAccessor(c);
        const seen: unknown[] = [];
        v.registerOnChange((x) => seen.push(x));
        v.writeValue('b');
        v.setDisabledState(true);
        return `${seen.join()} disabled=${v.disabled}`;
      })(),
  },
);
