import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F03',
  title: 'Follow the operating system color scheme',
  description: 'Theme auto follows the prefers-color-scheme media query of the operating system.',
  expectedBehavior: 'With Auto the canvas follows your system light or dark setting; no theme attribute is set.',
  controls: [

  ],
  setup(element, values, target) {
    const el = element as unknown as Record<string, unknown> & HTMLElement;
    el.theme = 'auto';
  },
});
