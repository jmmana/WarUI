import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F02',
  title: 'Replaceable handle chrome',
  expected:
    'A custom grip replaces the pill and still drags; hiding it removes its row.',
  props: { snapPoints: 'peek:220px,full:90%' },
  body: (k) => [
    k.el('span', { slot: 'handle' }, '⠿⠿⠿'),
    k.p('Drag the custom grip.'),
  ],
  inside: [
    [
      'Toggle grip',
      (s) => {
        s.showHandle = !s.showHandle;
      },
    ],
  ],
});
