import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F06',
  title:
    'Top corner radius presets (none, sm, md, lg, xl) & full-height flattening',
  expected: 'Pick a corner preset; at full height the corners flatten.',
  props: { snapPoints: 'half:55%,full:100%', flattenOnFullHeight: true },
  controls: [
    {
      type: 'select',
      name: 'radius',
      label: 'Radius',
      default: 'xl',
      options: ['none', 'sm', 'md', 'lg', 'xl'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
});
