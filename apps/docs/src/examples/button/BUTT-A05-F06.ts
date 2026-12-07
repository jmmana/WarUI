import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F06',
  title: 'Press cancellation',
  description: 'Dragging out or scrolling cancels the press.',
  expectedBehavior: 'Releasing outside logs a cancel and does not activate.',
  attributes: [['rearm-on-reenter', true]],
  setup(element, log) {
    Object.assign(element, {
      onPressCancel: () => log('onPressCancel'),
      onActivate: () => log('onActivate'),
    });
  },
});
