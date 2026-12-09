import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'SPAR-A08-F12',
  title: 'Packaging, tree-shaking and CDN use',
  description:
    'Measured size of the ES module, with sideEffects limited to element registration.',
  component: 'sparkline',
  tag: 'war-sparkline',
});
