import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'LIGH-A10-F11',
  title: 'Lazy loading and bundlers',
  description:
    'Measured bundle size of eager and lazy use, and a real dynamic import.',
  component: 'lightbox',
  tag: 'war-lightbox',
});
