import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A10-F06',
  title: 'Light, dark and system themes',
  description:
    'theme selects light, dark or the system preference. Set the attribute in markup to avoid a theme flash.',
  expectedBehavior:
    'Changing the system scheme updates the button without a reload.',
  attributes: [['theme', 'system']],
  setup(element, log) {
    element.addEventListener('war-theme-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
