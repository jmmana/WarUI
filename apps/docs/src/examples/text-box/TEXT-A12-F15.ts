import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'TEXT-A12-F15',
  title: 'SSR-safe rendering',
  description:
    'Server HTML carries the label, value and description; without JavaScript a native field submits the value.',
  fixtures: ['text-box'],
});
