import { collapseExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';
export default collapseExample(
  'COLL-A04-F05',
  'Collapsible region',
  'Switch the disclosure between a vertical region and a sidebar.',
  choice('orientation', 'Orientation', 'horizontal', [
    'vertical',
    'horizontal',
  ]),
  { 'default-open': '', label: 'Sidebar' },
);
