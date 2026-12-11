import { selectCreateCore } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F15',
  'Generic option type (TOption)',
  "Accessors receive the user's own domain type.",
  {
    attributes: [['label', 'Generic option type (TOption)']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        interface User {
          id: number;
          name: string;
        }
        const c = selectCreateCore<User, number>({
          options: [{ id: 7, name: 'Ana' }],
          getValue: (u) => u.id,
        });
        c.select(0);
        return String(c.getSnapshot().value);
      })(),
  },
);
