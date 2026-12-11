import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F06',
  title: 'Icon-only trigger zone',
  expected:
    'With trigger-zone="indicator" only the indicator button toggles; clicking the title does nothing.',
  controls: [check('zone', 'Indicator zone', true)],
  markup: (v) =>
    faq(
      v.zone
        ? {
            shipping: ' trigger-zone="indicator"',
            returns: ' trigger-zone="indicator"',
            warranty: ' trigger-zone="indicator"',
          }
        : {},
    ),
});
