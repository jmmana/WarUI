import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'MSNRY-A08-F12',
  title: 'Bundle size and tree-shaking',
  description:
    'Packing (masonry-model) and the helpers (masonry-extras) are separate side-effect-free modules; only war-masonry registers the element. Sizes are measured at build time.',
  component: 'masonry',
  tag: 'war-masonry',
});
