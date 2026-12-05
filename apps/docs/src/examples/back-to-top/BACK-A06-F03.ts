import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F03',
  title: 'High-contrast theme',
  description: 'Preview a high-contrast palette that remains independent of the system theme.',
  expectedBehavior: 'The component uses system colors, a strong border and a visible focus indicator.',
  controls: [choice('theme', 'Theme', 'high-contrast', ['light', 'dark', 'high-contrast'])],
  attributes: (values) => [['theme', String(values.theme ?? 'high-contrast')]],
  source: [['theme', 'high-contrast']],
});
