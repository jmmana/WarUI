import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F07',
  title: 'Full-height takeover layout',
  expected: 'Take over the full height and return; what you typed stays.',
  props: { snapPoints: 'half:55%' },
  body: (k) => [k.field('Name')],
  inside: [
    [
      'Take over',
      (s) => {
        s.takeover = true;
      },
    ],
  ],
});
