import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F08',
  title: 'Focused field reveal',
  expected:
    'Focusing a hidden field scrolls the body to it; a visible one does not move.',
  props: { snapPoints: 'half:60%' },
  body: (k) => [
    k.field('Visible field'),
    ...k.rows(15),
    k.field('Far field', { id: 'far' }),
  ],
  inside: [
    [
      'Focus the far field',
      (s, k) => {
        s.querySelector<HTMLInputElement>('#far')?.focus();
        k.log('focused far field');
      },
    ],
  ],
});
