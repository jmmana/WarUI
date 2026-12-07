import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F05',
  title: 'Router integration',
  description: 'navigate handles plain primary clicks.',
  expectedBehavior: 'Modified clicks keep native browser behaviour.',
  label: 'Settings',
  attributes: [['href', '#settings']],
  setup(element, log) {
    Object.assign(element, {
      navigate: (href: string) => log(`router: ${href}`),
    });
  },
});
