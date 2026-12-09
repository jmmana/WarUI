import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'MASK-A11-F06',
  title: 'Lazy loading of features',
  description:
    'The masked input loads on demand; rarely used features are separate chunks.',
  component: 'masked-input',
  tag: 'war-masked-input',
});
