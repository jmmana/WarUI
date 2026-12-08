import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'MASK-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    "The masked value is already formatted in the server response.",
  fixtures: ["masked-input", "masked-input-de"],
});
