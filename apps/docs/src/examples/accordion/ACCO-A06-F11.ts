import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F11',
  title: 'Non-collapsible single-expand state',
  expected:
    'With collapsible=false the open header reports aria-disabled so it cannot be closed.',
  controls: [],
  attributes: () => [['collapsible', 'false']],
});
