import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SPLI-A05-F09',
  title: 'Server-rendered panes with saved sizes',
  description:
    'Saved sizes render as percentages on the server, so hydration does not move the divider.',
  fixtures: ['splitter'],
});
