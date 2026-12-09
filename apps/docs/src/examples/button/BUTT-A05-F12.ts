import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F12',
  title: 'Long press',
  description:
    'long-press-ms adds a secondary action without a following activation.',
  expectedBehavior: 'Holding logs onLongPress; a short click activates.',
  attributes: [['long-press-ms', '600']],
  setup(element, log) {
    Object.assign(element, {
      onLongPress: () => log('onLongPress'),
      onActivate: () => log('onActivate'),
    });
  },
});
