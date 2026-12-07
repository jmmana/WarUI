import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F03',
  title: 'Press lifecycle',
  description:
    'Press start, up, end and change callbacks fire in a stable order.',
  expectedBehavior: 'The log shows the latest lifecycle step.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onPressStart: () => log('onPressStart'),
      onPressUp: () => log('onPressUp'),
      onPressEnd: () => log('onPressEnd'),
      onPressCancel: () => log('onPressCancel'),
    });
  },
});
