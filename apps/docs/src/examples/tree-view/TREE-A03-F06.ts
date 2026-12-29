import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F06',
  title: 'Methods',
  description: 'Open, close, turn and ask about one node from code.',
  expectedBehavior:
    'Each button answers true when it changed the node; an unknown key answers false.',
  script: "tree.expand('src/components', { reveal: true });",
  controls: [{ name: 'key', label: 'Key', type: 'text', default: 'src' }],
  actions: ({ key }) => ({
    Expand: (tree) => tree.expand(String(key), { reveal: true }),
    Collapse: (tree) => tree.collapse(String(key)),
    Toggle: (tree) => tree.toggle(String(key)),
    isExpanded: (tree) => tree.isExpanded(String(key)),
    getExpandedKeys: (tree) => tree.getExpandedKeys(),
  }),
});
