import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F01',
  title: 'Unified activation',
  description: 'onActivate fires once for mouse, touch, pen and keyboard.',
  expectedBehavior: 'The log shows the input type of each activation.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onActivate: ({ pointerType }: { pointerType: string }) =>
        log(pointerType),
    });
  },
});
