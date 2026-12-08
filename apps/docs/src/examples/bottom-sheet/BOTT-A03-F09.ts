import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F09',
  title: 'Closed-state edge reveal',
  expected:
    'While closed, drag up from the strip at the bottom edge; a short drag removes the preview.',
  props: { edgeReveal: true, edgeSize: 28, snapPoints: 'half:50%' },
  controls: [
    {
      type: 'checkbox',
      name: 'edgeReveal',
      label: 'Edge reveal',
      default: true,
    },
  ],
});
