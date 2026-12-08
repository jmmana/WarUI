import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F10',
  title:
    'Custom brand/accent theming (--war-sheet-accent) for handle & active indicators',
  expected:
    '--war-sheet-accent tints the active grip, focus ring and primary action; unset it to return to neutral.',
  props: {
    snapPoints: 'half:50%,full:85%',
    actions: [{ id: 'ok', label: 'Apply', primary: true }],
  },
  inside: [
    [
      'Brand accent',
      (s) => s.style.setProperty('--war-sheet-accent', '#be185d'),
    ],
    [
      'Unset',
      (s) => {
        s.style.removeProperty('--war-sheet-accent');
      },
    ],
  ],
});
