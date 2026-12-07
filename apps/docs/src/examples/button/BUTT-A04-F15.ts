import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F15',
  title: 'Error feedback',
  description: 'error-text is shown and announced assertively after rejection.',
  expectedBehavior: 'The label reads Could not save and then resets.',
  attributes: [['error-text', 'Could not save']],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => Promise.reject(new Error('offline')),
    });
    log('activate to fail');
  },
});
