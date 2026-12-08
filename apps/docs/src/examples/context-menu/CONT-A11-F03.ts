import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F03',
  'Malformed and duplicate input',
  'Bad entries are skipped without errors.',
  {
    setup: ({ menu }) => {
      menu.items = [
        null,
        { label: 'no id' },
        { id: 'a', label: 'Good' },
        { id: 'a', label: 'Duplicate' },
      ] as unknown as typeof menu.items;
    },
    code: "menu.items = [null, { label: 'no id' }, { id: 'a', label: 'Good' }, { id: 'a', label: 'Duplicate' }] as unknown as typeof menu.items;",
  },
);
