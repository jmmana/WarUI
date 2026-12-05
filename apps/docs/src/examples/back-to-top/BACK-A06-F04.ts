import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F04',
  title: 'Density and size',
  description: 'Set spacing density independently from the component size.',
  expectedBehavior: 'Compact, comfortable and spacious layouts retain a safe target size.',
  controls: [choice('density', 'Density', 'comfortable', ['compact', 'comfortable', 'spacious']), choice('size', 'Size', 'md', ['sm', 'md', 'lg', 'xl'])],
  attributes: (values) => [['density', String(values.density ?? 'comfortable')], ['size', String(values.size ?? 'md')]],
  source: [['density', 'compact'], ['size', 'lg']],
});
