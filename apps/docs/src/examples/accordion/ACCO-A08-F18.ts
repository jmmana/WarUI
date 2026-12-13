import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A08-F18',
  title: 'Headless / unstyled mode',
  expected:
    'unstyled removes borders and padding so you can supply your own styling.',
  controls: [check('unstyled', 'Unstyled', true)],
  attributes: (v) => (v.unstyled ? [['unstyled', true]] : []),
});
