import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'SIDE-A11-F06',
  title: 'Lazy loading of features',
  description:
    'The sidebar loads on demand; its optional parts are separate chunks measured at build time.',
  component: 'sidebar',
  tag: 'war-sidebar',
});
