import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F09',
  title: 'What opens a node',
  description: 'The arrow only, a click or a double click on the row.',
  expectedBehavior:
    'The rows behave as the chosen trigger says; the arrow always works.',
  script: "tree.expandTrigger = 'click';",
  controls: [
    choice('trigger', 'expandTrigger', 'toggle', [
      'toggle',
      'click',
      'doubleClick',
    ]),
    check('collapse', 'collapseOnTriggerWhenExpanded', true),
    check('select', 'selectOnExpandClick', true),
  ],
  properties: (values) => ({
    expandTrigger: values.trigger as 'toggle' | 'click' | 'doubleClick',
    collapseOnTriggerWhenExpanded: values.collapse === true,
    selectOnExpandClick: values.select === true,
  }),
});
