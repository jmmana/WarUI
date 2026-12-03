import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample({
  featureId: 'COLL-A06-F02',
  title: 'Light, dark and auto',
  expectedBehavior:
    'Switch palettes or select auto to follow the system color scheme.',
  controls: [choice('theme', 'Theme', 'auto', ['light', 'dark', 'auto'])],
});
