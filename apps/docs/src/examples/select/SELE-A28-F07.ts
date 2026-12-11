import { selectCreateCore } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F07',
  'Typed generic props showcase',
  'Accessors infer the option and value types.',
  {
    attributes: [['label', 'Typed generic props showcase']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        interface User {
          id: number;
          name: string;
        }
        const c = selectCreateCore<User, number>({
          options: [{ id: 3, name: 'Ana' }],
          getValue: (u) => u.id,
        });
        c.select(0);
        const v: number | undefined = c.getSnapshot().value;
        return `value typed as number: ${String(v)}`;
      })(),
  },
);
