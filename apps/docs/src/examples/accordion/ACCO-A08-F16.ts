import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F16',
  title: 'Motion tokens and reduced motion',
  expected:
    'Duration and easing come from tokens and drop to zero for reduced motion.',
  controls: [],
  attributes: () => [['duration', '500']],
});
