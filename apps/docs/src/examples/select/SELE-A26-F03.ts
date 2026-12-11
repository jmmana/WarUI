import { selectCreateController, selectPartProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F03',
  'Composable sub-parts: Root, Trigger, Listbox, Option',
  'Every part gets its props from one shared controller.',
  {
    attributes: [
      ['label', 'Composable sub-parts: Root, Trigger, Listbox, Option'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a'] });
        return JSON.stringify(
          ['Root', 'Trigger', 'Value', 'Listbox', 'Option', 'Label'].map((p) =>
            selectPartProps(p as 'Root', c),
          ),
        );
      })(),
  },
);
