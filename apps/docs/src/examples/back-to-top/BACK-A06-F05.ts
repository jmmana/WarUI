import { backToTopDesignExample } from '../../lib/back-to-top-example.js';
import { choice } from '../../lib/element-example.js';

export default backToTopDesignExample({
  featureId: 'BACK-A06-F05',
  title: 'Exposed parts',
  description: 'Style a stable part from the surrounding page stylesheet.',
  expectedBehavior: 'Only the selected named part changes.',
  controls: [
    choice('part', 'Part', 'base', ['base', 'icon', 'label', 'ring', 'badge']),
  ],
  attributes: [['progress', true]],
  source: [['progress', true]],
  configure(demo, values) {
    const style = demo.root.ownerDocument.createElement('style');
    const part = String(values.part ?? 'base');
    style.textContent = `war-back-to-top::part(${part}) { outline: 2px solid var(--war-color-info); }`;
    demo.root.prepend(style);
  },
});
