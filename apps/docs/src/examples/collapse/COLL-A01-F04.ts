import { collapseExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseExample(
  'COLL-A01-F04',
  'Animation styles',
  'Select a motion style and activate the disclosure.',
  choice('animation', 'Animation', 'fade', [
    'height',
    'fade',
    'slide',
    'scale',
    'none',
  ]),
  {},
);
