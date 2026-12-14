import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F17',
  title: 'Find in collapsed panels',
  expected:
    'Search for Returns details with browser Find. Supporting browsers reveal the panel; keepMounted is required. Other browsers use standard hidden panels.',
  controls: [
    check('find', 'Find in page', true),
    check('keep', 'Keep mounted', true),
  ],
  attributes: (v) => [
    ['keep-mounted', String(v.keep)],
    ...(v.find ? [['hidden-until-found', true] as const] : []),
  ],
});
