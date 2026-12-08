import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F09',
  title: 'Multi-step sheet workflow',
  expected:
    'Next validates the step, Back keeps values and the optional step can be skipped.',
  body: (k) => [
    k.el(
      'div',
      { 'data-war-panel': 'name' },
      k.field('Name', { required: '' }),
    ),
    k.el(
      'div',
      { 'data-war-panel': 'note', 'data-war-skippable': '' },
      k.field('Note (optional)', { required: '' }),
    ),
    k.el('div', { 'data-war-panel': 'done' }, 'All set.'),
  ],
  inside: [
    ['Next', (s, k) => k.log(`advanced: ${s.next()}`)],
    ['Skip', (s, k) => k.log(`skipped: ${s.skip()}`)],
    ['Back', (s) => s.back()],
  ],
});
