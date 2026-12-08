import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'NUME-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    'The server sends the labelled spin button with its value, and the browser hydrates the same nodes.',
  fixtures: ['numeric-text-box', 'numeric-text-box-de'],
});
