import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A06-F01',
  'Design tokens',
  'Adjust space between the illustration, message and actions with a component token.',
  {
    name: 'gap',
    label: 'Gap in pixels',
    type: 'number',
    default: 12,
    min: 0,
    max: 40,
  },
  { type: 'first-use', illustration: 'no-data' },
  '',
  (element, value) => {
    element.style.setProperty('--war-empty-state-gap', `${Number(value)}px`);
  },
);
