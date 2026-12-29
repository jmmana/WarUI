import {
  createCheckExample,
  renderCheckTree,
  check,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F17',
  'Check from code',
  'Methods check in bulk with the rules of a click.',
  'Each button logs one event marked api.',
  [check('cascade', 'cascade for setChecked', true), check('force', 'force')],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      announceBulkChanges: true,
    });
    const { tree } = demo;
    const options = {
      cascade: values.cascade === true,
      force: values.force === true,
    };
    demo.addButton('Check all', () => tree.setAllChecked(true, options));
    demo.addButton('Uncheck all', () => tree.setAllChecked(false, options));
    demo.addButton('Invert', () => tree.toggleAllChecked(options));
    demo.addButton('Check preset A', () =>
      tree.setChecked(['Reports', 'Billing'], true, options),
    );
    demo.addButton('Toggle Security', () =>
      tree.toggleChecked('Security', options),
    );
  },
  ' checkboxes',
);
