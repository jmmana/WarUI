import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F06',
  'Horizontal handle width',
  'Resize the visible handle when the sidebar is closed.',
  {
    name: 'collapsed-size',
    label: 'Handle width in pixels',
    type: 'number',
    default: 90,
    min: 44,
    max: 200,
  },
  { orientation: 'horizontal' },
);
