import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'TEXT-A12-F16',
  title: 'Hydration safety and pre-hydration input',
  description:
    'Type in the field before pressing Hydrate: with adopt-dom the text stays, with prefer-state the server value wins.',
  fixtures: ['text-box', 'text-box-prefer-state'],
});
