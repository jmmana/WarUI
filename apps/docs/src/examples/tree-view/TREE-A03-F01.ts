import {
  createExpandExample,
  parseKeys,
} from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F01',
  title: 'Initial expansion',
  description: 'The tree keeps its own open nodes, seeded once.',
  expectedBehavior:
    'src and src/components start open; editing the keys does nothing until the tree is mounted again.',
  script: "tree.defaultExpandedKeys = ['src', 'src/components'];",
  controls: [
    {
      name: 'keys',
      label: 'defaultExpandedKeys (commas)',
      type: 'text',
      default: 'src, src/components',
    },
  ],
  properties: (values) => ({ defaultExpandedKeys: parseKeys(values.keys) }),
});
