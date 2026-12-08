import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F06',
  title: 'Skip-detent gesture option',
  expected:
    'By default one long drag stops at the next detent; raise the limit to skip.',
  props: { snapPoints: 'a:130px,b:220px,c:310px,d:400px' },
  controls: [
    {
      type: 'number',
      name: 'maxSkip',
      label: 'Most detents per drag',
      default: 1,
      min: 1,
      max: 3,
    },
  ],
});
