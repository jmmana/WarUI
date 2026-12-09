import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'CARO-A10-F09',
  title: 'Server rendering with Declarative Shadow DOM',
  description:
    'The region, the slide labels and the images are drawn by the server, and the element hydrates in place without recreating the slides.',
  fixtures: ['carousel', 'carousel-active'],
});
