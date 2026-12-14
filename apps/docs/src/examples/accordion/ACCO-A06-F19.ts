import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F19',
  title: 'Nested accordion keyboard scoping',
  expected:
    'Arrow keys inside the child cycle only child headers, while parent headers navigate among parents. Child headings are one level deeper by default.',
  controls: [],
});
