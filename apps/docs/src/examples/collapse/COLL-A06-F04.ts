import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample({
  featureId: 'COLL-A06-F04',
  title: 'Density and size',
  expectedBehavior:
    'Change padding and text size independently. The trigger retains a minimum hit area.',
  controls: [
    choice('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    choice('size', 'Text size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
  ],
});
