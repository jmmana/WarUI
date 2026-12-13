import { selectCreateController, selectPartProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F05',
  'Searchable input sub-part (combobox mode)',
  'Typing filters the listbox.',
  {
    attributes: [['label', 'Searchable input sub-part (combobox mode)']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({
          items: ['Apple', 'Banana', 'Cherry'],
        });
        c.setInputValue('an');
        return JSON.stringify([
          selectPartProps('Input', c),
          c.visible().map((v) => v.item),
        ]);
      })(),
  },
);
