import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F08',
  title:
    'Sticky header & footer dividers with scroll-aware elevation (stickyHeader, stickyFooter)',
  expected:
    'Header and footer stay pinned; their dividers appear only when there is content beyond them.',
  props: {
    snapPoints: 'half:65%',
    actions: [{ id: 'ok', label: 'Done', primary: true }],
  },
  controls: [
    {
      type: 'checkbox',
      name: 'stickyHeader',
      label: 'Sticky header',
      default: true,
    },
    {
      type: 'checkbox',
      name: 'stickyFooter',
      label: 'Sticky footer',
      default: true,
    },
  ],
  body: (k) => k.rows(30),
});
