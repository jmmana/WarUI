import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F02',
  title:
    'Surface variants (default, floating, glass, flush) & desktop responsive framing',
  expected: 'Switch the four surfaces and cap the width on wide screens.',
  props: { desktopMaxWidth: '26rem', snapPoints: 'half:55%' },
  controls: [
    {
      type: 'select',
      name: 'variant',
      label: 'Variant',
      default: 'floating',
      options: ['default', 'floating', 'glass', 'flush'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
  body: (k) => [k.p('Surface variant preview.')],
});
