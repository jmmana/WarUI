import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F07',
  title:
    'Logical inline swipe-to-dismiss option (swipeDirection="down" | "inline-end")',
  expected:
    'Swipe down to dismiss, or sideways toward the end edge; a short swipe snaps back.',
  props: { snapPoints: 'half:55%' },
  controls: [
    {
      type: 'select',
      name: 'swipeDirection',
      label: 'Swipe',
      default: 'both',
      options: ['down', 'inline-end', 'both'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
});
