import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SCRO-A08-F06',
  title: 'Zero-CLS server rendering and hydration',
  description:
    'The bounded viewport and its content paint from the server HTML, and a scroll made before hydration is kept.',
  fixtures: ['scroll-area'],
});
