import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F12',
  title: 'Ref forwarding',
  description: 'controlRef and control expose the rendered element.',
  expectedBehavior: 'The log shows the rendered tag.',
  attributes: [['href', '#ref']],
  setup(element, log) {
    Object.assign(element, {
      controlRef: (node: HTMLElement | null) => {
        if (node) log(node.tagName);
      },
    });
  },
});
