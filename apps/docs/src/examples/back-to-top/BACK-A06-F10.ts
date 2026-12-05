import { backToTopDesignExample } from '../../lib/back-to-top-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F10',
  title: 'Custom labels and tooltips',
  description: 'Replace default copy with named slots while retaining button behavior.',
  expectedBehavior: 'Custom label and tooltip content appear in their stable parts.',
  controls: [],
  attributes: [['show-label', true], ['tooltip', 'Default hint']],
  source: [['show-label', true]],
  configure(demo) {
    for (const [slot, text] of [['label', 'Return to start'], ['tooltip', 'Go to the beginning'], ['empty', 'No sections found']]) {
      const node = demo.root.ownerDocument.createElement('span');
      node.slot = slot;
      node.textContent = text;
      demo.button.append(node);
    }
  },
});
