import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F05',
  title: 'Lazy body mounting (lazyMount) & unmount-on-close (unmountOnClose)',
  expected:
    'Content is created on first open and, if you choose, destroyed after closing.',
  body: (k) => [k.el('template', {}, k.field('Heavy content'))],
  props: { lazyMount: true },
  controls: [
    {
      type: 'checkbox',
      name: 'unmountOnClose',
      label: 'Unmount on close',
      default: true,
    },
  ],
  outside: [
    [
      'Count mounted fields',
      (s, k) => k.log(`${s.querySelectorAll('input').length}`),
    ],
  ],
});
