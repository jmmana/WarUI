import { selectCreateController, selectPartProps } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F04',
  'Option groups as composable parts',
  'Group and GroupLabel parts with linked ids.',
  {
    attributes: [['label', 'Option groups as composable parts']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = selectCreateController({ items: ['a'] });
        return JSON.stringify([
          selectPartProps('Group', c, 1),
          selectPartProps('GroupLabel', c, 1),
        ]);
      })(),
  },
);
