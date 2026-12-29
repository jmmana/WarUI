import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F08',
  'Cascade down only',
  'A team grants its members; all members do not add the team.',
  'Check a team and its members are checked. Check every member and the team stays unchecked, mixed only with the display on.',
  [
    choice('cascade', 'checkMode', 'down', ['cascade', 'down', 'independent']),
    check('mixed', 'showIndeterminate'),
  ],
  async (target, values) => {
    await renderCheckTree(target, {
      checkMode: values.cascade as 'down',
      showIndeterminate: values.mixed === true,
    });
  },
  ' checkboxes check-mode="down"',
);
