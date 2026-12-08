import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SIDE-A06-F05',
  title: 'Server rendering and hydration',
  description:
    'Navigation links with the current page marked are usable from the server HTML.',
  fixtures: ['sidebar'],
});
