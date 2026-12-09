import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SPLI-A10-F07',
  title: 'Server rendering in English and Spanish',
  description:
    'The splitter renders its panes and localized labels on the server in both languages.',
  fixtures: ['splitter', 'splitter-es'],
});
