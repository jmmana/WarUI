import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'ALERT-A07-F09',
  title: 'Zero-CLS server rendering and hydration',
  description:
    'A closed dialog takes no space; an open one is announced as an alert dialog and becomes modal on hydration.',
  fixtures: ['alert-dialog', 'alert-dialog-open'],
});
