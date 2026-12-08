import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F06',
  title: 'Compact peek content',
  expected:
    'The low detent shows a summary, the tall one the full content; the choice persists.',
  props: { snapPoints: 'peek:200px,full:90%', peekAt: 'peek' },
  body: (k) => {
    const summary = k.el('p', { slot: 'peek' }, 'Selected: none');
    const select = k.el(
      'select',
      { 'aria-label': 'Route' },
      k.el('option', {}, 'Coast'),
      k.el('option', {}, 'Mountain'),
    );
    select.addEventListener(
      'change',
      () => (summary.textContent = `Selected: ${select.value}`),
    );
    return [summary, k.p('Full details:'), select];
  },
});
