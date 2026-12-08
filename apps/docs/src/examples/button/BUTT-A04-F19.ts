import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F19',
  title: 'Programmatic state API',
  description: 'setState, getState and reset drive the button from code.',
  expectedBehavior: 'Activating shows success feedback through the API.',
  attributes: [['success-text', 'Done']],
  setup(element, log) {
    element.addEventListener('war-click', () => {
      const api = element as unknown as { setState(state: 'success'): boolean };
      log(`committed: ${api.setState('success')}`);
    });
  },
});
