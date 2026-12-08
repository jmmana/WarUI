import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F07',
  title:
    'Drag handle visibility, position & custom handle slot (showHandle, handlePosition)',
  expected:
    'The handle sits inside or outside the surface, can be replaced through its slot or hidden.',
  props: { snapPoints: 'half:50%,full:85%' },
  controls: [
    {
      type: 'select',
      name: 'handlePosition',
      label: 'Position',
      default: 'outside',
      options: ['inside', 'outside'].map((v) => ({ value: v, label: v })),
    },
    {
      type: 'checkbox',
      name: 'showHandle',
      label: 'Show handle',
      default: true,
    },
  ],
});
