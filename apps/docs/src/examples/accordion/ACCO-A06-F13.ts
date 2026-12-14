import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F13',
  title: 'Accessible bulk controls',
  expected:
    'Native bulk buttons preserve focus and skip disabled sections. Expand all is available only in multiple mode.',
  controls: [
    check('multiple', 'Multiple', true),
    check('bulk', 'Show controls', true),
  ],
  attributes: (v) => [
    ['expand-mode', v.multiple ? 'multiple' : 'single'],
    ['aria-label', 'FAQ'],
    ...(v.bulk ? [['show-bulk-controls', true] as const] : []),
  ],
});
