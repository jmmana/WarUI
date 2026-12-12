import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F13',
  title: 'Declarative ignore zones',
  expected:
    'The badge handles its own click without toggling. Disable ignore to restore toggling.',
  controls: [check('ignore', 'Ignore badge clicks', true)],
  markup: (v) =>
    faq().replaceAll(
      '<p slot="panel">',
      `<span slot="badge" ${v.ignore ? 'data-war-accordion-ignore' : ''}>Info</span><p slot="panel">`,
    ),
});
