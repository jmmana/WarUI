import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F20',
  title: 'Custom content template',
  description: 'renderContent replaces the default content with typed context.',
  expectedBehavior: 'The label is rendered through the template function.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      renderContent: (context: { label: string }) => `★ ${context.label}`,
    });
  },
});
