import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SPLIT-A08-F06',
  title: 'Zero-CLS server rendering and hydration',
  description:
    'The split button is rendered as Declarative Shadow DOM without a window or document, and hydrates in place with the same geometry.',
  fixtures: ['split-button'],
});
