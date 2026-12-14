import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F10',
  title: 'Per-item color and status accent',
  expected:
    'accent info, success, warning or danger draws a colored bar at the start of an item.',
  controls: [],
  markup: () =>
    item('a', 'Info', ' accent="info"') +
    item('b', 'Success', ' accent="success"') +
    item('c', 'Warning', ' accent="warning"') +
    item('d', 'Danger', ' accent="danger"'),
});
