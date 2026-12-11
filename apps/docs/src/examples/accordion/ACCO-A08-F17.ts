import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F17',
  title: 'RTL-aware theming with logical properties',
  expected: 'Accents, borders and padding mirror in RTL without extra CSS.',
  controls: [],
  attributes: () => [
    ['dir', 'rtl'],
    ['variant', 'separated'],
  ],
  markup: () =>
    item('a', 'Info', ' accent="info"') +
    item('b', 'Danger', ' accent="danger"'),
});
