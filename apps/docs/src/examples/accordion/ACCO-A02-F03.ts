import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F03',
  title: 'Collapsible',
  expected:
    'With collapsible false the last open header cannot be closed and is marked aria-disabled.',
  controls: [check('collapsible', 'collapsible')],
  attributes: (v) => [['collapsible', String(v.collapsible)]],
});
