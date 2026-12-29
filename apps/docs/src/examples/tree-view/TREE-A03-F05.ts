import { check } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F05',
  title: 'Events that can refuse',
  description: 'The before events can stop a node from opening or closing.',
  expectedBehavior:
    'A refused node logs its before event only and stays as it was.',
  script:
    "tree.addEventListener('war-before-expand', (e) => e.detail.key === 'docs' && e.preventDefault());",
  controls: [
    check('blockExpand', 'Block opening docs', true),
    check('blockCollapse', 'Block closing src'),
  ],
  properties: () => ({ defaultExpandedKeys: ['src'] }),
  setup: (tree, values) => {
    tree.addEventListener('war-before-expand', (event) => {
      if (values.blockExpand && (event as CustomEvent).detail.key === 'docs')
        event.preventDefault();
    });
    tree.addEventListener('war-before-collapse', (event) => {
      if (values.blockCollapse && (event as CustomEvent).detail.key === 'src')
        event.preventDefault();
    });
  },
});
