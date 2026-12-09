import { bundleSizeExample } from '../../lib/bundle-size-example.js';

export default bundleSizeExample({
  featureId: 'RESU-A08-F10',
  title: 'Tree-shakeable ESM subpaths and runtime dependencies',
  description:
    'The packages in the measured bundle are listed; only Lit is a runtime dependency.',
  component: 'result-page',
  tag: 'war-result-page',
});
