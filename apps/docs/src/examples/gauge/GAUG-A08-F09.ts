import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'GAUG-A08-F09',
  title: 'Tree-shakeable modular subpath exports (radial vs. linear)',
  description:
    'components/gauge/radial and components/gauge/linear each load one shape; the build lists the measured size of both next to the full gauge.',
  component: 'gauge',
  tag: 'war-gauge',
});
