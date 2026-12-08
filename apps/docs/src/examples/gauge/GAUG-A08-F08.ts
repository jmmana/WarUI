import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'GAUG-A08-F08',
  title: 'Server rendering with Declarative Shadow DOM',
  description:
    "The dial and its meter semantics are drawn by the server and hydrated in place.",
  fixtures: ["gauge"],
});
