import { backToTopDemo, backToTopExample, backToTopSource } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F06',
    title: 'Custom button content',
    description: 'Place custom markup inside the scroll button.',
    expectedBehavior: 'The button displays the supplied icon and text.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      const content = target.ownerDocument.createElement('span');
      content.slot = 'content';
      content.textContent = '↑ Read from top';
      button.append(content);
      button.showLabel = true;
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '<span slot="content">↑ Read from top</span>'),
);
