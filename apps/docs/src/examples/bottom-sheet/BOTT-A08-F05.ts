import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F05',
  title: 'Backdrop scrim modes (dim, blur, transparent, none)',
  expected:
    'Dim, blur, transparent or no backdrop; with none the page button stays clickable.',
  props: { snapPoints: 'peek:200px' },
  controls: [
    {
      type: 'select',
      name: 'backdrop',
      label: 'Backdrop',
      default: 'blur',
      options: ['dim', 'blur', 'transparent', 'none'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
  outside: [['Background button', (_s, k) => k.log('background clicked')]],
});
