import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F08',
  title: 'Color scales and palettes',
  description: 'Preview built-in color scales and choose an accessible default.',
  expectedBehavior: 'The selected scale updates the button color while its label remains visible.',
  controls: [choice('color-scale', 'Palette', 'accessible', ['accessible', 'sequential', 'diverging', 'warm', 'cool'])],
  attributes: (values) => [['color-scale', String(values['color-scale'] ?? 'accessible')], ['show-label', true]],
  source: [['color-scale', 'warm'], ['show-label', true]],
});
