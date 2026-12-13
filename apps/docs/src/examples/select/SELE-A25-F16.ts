import { selectCreateCore } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F16',
  'Generic value type and multiple discriminant',
  'multiple switches the value type to an array.',
  {
    attributes: [['label', 'Generic value type and multiple discriminant']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateCore({
          options: [1, 2, 3],
          getValue: (o) => o,
          multiple: true as const,
        });
        c.select(0);
        c.select(2);
        return JSON.stringify(c.getSnapshot().value);
      })(),
  },
);
