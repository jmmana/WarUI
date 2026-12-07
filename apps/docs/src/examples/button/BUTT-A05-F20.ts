import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F20',
  title: 'Cancelable event contract',
  description: 'preventDefault in onPressStart cancels the activation.',
  expectedBehavior: 'Pointer presses are cancelled and nothing activates.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onPressStart: (event: { preventDefault(): void }) => {
        event.preventDefault();
        log('cancelled at press start');
      },
      onActivate: () => log('activated'),
    });
  },
});
