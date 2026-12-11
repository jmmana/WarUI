import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'CURR-A10-F11',
  title: 'Lazy loading and bundlers',
  description:
    'The field loads with one import or on demand with import(); the form binding, the test helpers and the money module are separate files, so a basic field leaves them out. The build measures each one.',
  component: 'currency-input',
  tag: 'war-currency-input',
});
