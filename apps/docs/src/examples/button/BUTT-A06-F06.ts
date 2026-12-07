import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F06',
  title: 'Active route state',
  description: 'current-href and active-match set aria-current.',
  expectedBehavior: 'The matching link reports the current page.',
  label: 'Docs',
  attributes: [
    ['href', '/docs'],
    ['current-href', '/docs/button'],
    ['active-match', 'prefix'],
  ],
  setup(element, log) {
    Object.assign(element, {
      navigate: (href: string) => log(`router: ${href}`),
    });
  },
});
