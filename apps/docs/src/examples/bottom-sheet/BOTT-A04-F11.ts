import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F11',
  title: 'Incremental panel disclosure',
  expected:
    'Expand sections one by one; changing detent or collapsing one leaves the others open.',
  props: { snapPoints: 'half:65%,full:90%' },
  body: (k) =>
    ['Delivery', 'Payment', 'Notes'].map((name) =>
      k.el(
        'details',
        {},
        k.el('summary', {}, name),
        k.p(`${name} fields appear here in order.`),
      ),
    ),
});
