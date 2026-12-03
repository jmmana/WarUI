import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F02',
  'Scrollable content',
  'Adjust the maximum height and scroll inside the panel.',
  {
    name: 'max-height',
    label: 'Maximum height in pixels',
    type: 'number',
    default: 120,
    min: 80,
    max: 250,
  },
  { 'default-open': '' },
  undefined,
  '<p>First paragraph</p><p>Second paragraph</p><p>Third paragraph</p><p>Fourth paragraph</p><p>Last paragraph</p>',
);
