import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'ALERT-A07-F10',
  title: 'Tree-shakeable modular imports',
  description:
    'The declarative dialog bundle does not contain the imperative service unless imported.',
  component: 'alert-dialog',
  tag: 'war-alert-dialog',
});
