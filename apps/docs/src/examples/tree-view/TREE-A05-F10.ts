import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F10',
  'Independent checks',
  'Every node is checked on its own; nothing spreads.',
  'A click changes one key and no node is ever mixed. The count beside a node changes no state.',
  [
    choice('cascade', 'checkMode', 'independent', ['cascade', 'independent']),
    check('badge', 'Show descendant count', true),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      checkMode: values.cascade as 'independent',
      checkedCount: values.badge === true,
    });
  },
  ' checkboxes check-mode="independent" checked-count',
);
