import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F16',
  title: 'Reveal a node',
  description: 'Opens the ancestors of a node and brings it into view.',
  expectedBehavior:
    'Only the ancestors open; the answer says whether the node was found.',
  script: "await tree.revealNode('invoice', { focus: true });",
  controls: [
    { name: 'key', label: 'Target key', type: 'text', default: 'invoice' },
    check('scroll', 'scroll', true),
    check('focus', 'focus', true),
    check('select', 'select'),
    choice('align', 'align', 'nearest', ['start', 'center', 'nearest']),
  ],
  actions: (values) => ({
    Reveal: (tree) =>
      tree.revealNode(String(values.key), {
        scroll: values.scroll === true,
        focus: values.focus === true,
        select: values.select === true,
        align: values.align as 'start' | 'center' | 'nearest',
      }),
  }),
});
