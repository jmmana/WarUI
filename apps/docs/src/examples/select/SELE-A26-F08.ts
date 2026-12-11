import {
  selectCreateController,
  selectRenderOptions,
} from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F08',
  'renderOption render prop',
  'Each option gets its live state and match ranges.',
  {
    attributes: [['label', 'renderOption render prop']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['Apple', 'Banana'] });
        c.setInputValue('an');
        c.selectItem(1);
        return JSON.stringify(
          selectRenderOptions(
            c,
            (i, s) =>
              `${i} selected=${s.selected} ranges=${JSON.stringify(s.ranges)}`,
          ),
        );
      })(),
  },
);
