import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F05',
  title: 'Separate expand and collapse timing',
  expected: 'Opening takes duration and closing takes collapse-duration.',
  controls: [],
  attributes: () => [
    ['duration', '600'],
    ['collapse-duration', '150'],
  ],
});
