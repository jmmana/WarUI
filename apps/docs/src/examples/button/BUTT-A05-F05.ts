import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F05',
  title: 'Disabled suppression',
  description: 'Disabled buttons fire no press or activation callbacks.',
  expectedBehavior: 'Nothing is logged although the button takes focus.',
  attributes: [['soft-disabled', true]],
  setup(element, log) {
    Object.assign(element, {
      onPressStart: () => log('onPressStart'),
      onActivate: () => log('onActivate'),
    });
  },
});
