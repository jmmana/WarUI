import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F03',
  title: 'Pinned action region',
  expected:
    'The footer stays in view at every detent; flow mode puts it after the last row.',
  props: {
    snapPoints: 'half:60%,full:90%',
    actions: [{ id: 'save', label: 'Save', primary: true }],
  },
  body: (k) => k.rows(20),
  controls: [
    {
      type: 'select',
      name: 'footerMode',
      label: 'Footer',
      default: 'pinned',
      options: [
        { value: 'pinned', label: 'pinned' },
        { value: 'flow', label: 'flow' },
      ],
    },
  ],
});
