import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F06',
  title: 'Boundary scroll containment',
  expected:
    'With containment on, scrolling past the end never scrolls the page; turn it off to allow chaining.',
  page: true,
  props: { modal: false, snapPoints: 'half:50%' },
  controls: [
    {
      type: 'checkbox',
      name: 'containScroll',
      label: 'Contain scroll',
      default: true,
    },
  ],
  body: (k) => k.rows(30),
});
