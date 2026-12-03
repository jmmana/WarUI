import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample({
  featureId: 'COLL-A06-F03',
  title: 'High contrast',
  expectedBehavior:
    'Choose high contrast to increase border and keyboard focus outline widths. Tab to the trigger to see the outline.',
  controls: [
    choice('theme', 'Theme', 'high-contrast', [
      'high-contrast',
      'light',
      'dark',
      'auto',
    ]),
  ],
});
