import {
  createCheckExample,
  renderCheckTree,
  check,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F03',
  'Controlled checks',
  'The application owns checkedKeys; the tree only asks.',
  'Edit the JSON and the boxes follow. With Reject changes on, a click is reported and nothing changes.',
  [check('reject', 'Reject changes')],
  async (target, values) => {
    const demo = await renderCheckTree(target, { checkedKeys: ['Billing'] });
    const editor = target.ownerDocument.createElement('textarea');
    editor.setAttribute('aria-label', 'checkedKeys as JSON');
    const apply = (keys: string[]) => {
      demo.tree.checkedKeys = keys;
      editor.value = JSON.stringify(keys);
    };
    editor.addEventListener('input', () => {
      try {
        const keys: unknown = JSON.parse(editor.value);
        if (Array.isArray(keys)) demo.tree.checkedKeys = keys.map(String);
      } catch {
        // Half-typed JSON: wait for the rest.
      }
    });
    demo.tree.addEventListener('war-check-change', (event) => {
      const { checkedKeys } = (event as CustomEvent<{ checkedKeys: string[] }>)
        .detail;
      if (values.reject !== true) apply(checkedKeys);
    });
    apply(['Billing']);
    demo.addButton('Reset', () => apply(['Billing']));
    target.prepend(editor);
  },
  ' checkboxes',
);
