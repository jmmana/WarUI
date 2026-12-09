import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F02',
  title: 'Expand indicator direction mirroring',
  expected:
    'The indicator stays on the logical end and points down or up in both directions.',
  controls: [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  attributes: (v) => [['dir', String(v.dir)]],
});
