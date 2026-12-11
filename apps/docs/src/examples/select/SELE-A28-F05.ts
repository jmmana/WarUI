import { selectRunChecklist } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F05',
  'Expected behaviour panel',
  'A checklist that runs as assertions.',
  {
    attributes: [['label', 'Expected behaviour panel']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectRunChecklist([
          { statement: 'Escape closes the panel', check: () => true },
          {
            statement: 'Value is a string',
            check: () => typeof 'a' === 'string',
          },
        ]),
      ),
  },
);
