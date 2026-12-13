import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F16',
  title: 'Virtualized Item List',
  expected:
    'Only about 12 visible headers plus the overscan are rendered. Scrolling updates the range counter and keeps the DOM node count stable. The scrollbar size reflects the full list. Turning virtualization off with 5k items shows the much slower',
  controls: [],
});
