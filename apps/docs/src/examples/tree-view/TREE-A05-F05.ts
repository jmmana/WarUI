import {
  createCheckExample,
  renderCheckTree,
  check,
  choice,
} from '../../lib/tree-view-check-example.js';

export default createCheckExample(
  'TREE-A05-F05',
  'Checking with the keyboard',
  'The check key toggles the focused node; true, false and mixed are announced.',
  'Arrows move the focus. The configured key checks without moving focus or selection; holding it checks once.',
  [
    choice('key', 'keyboardCheckKey', 'space', ['space', 'enter', 'both']),
    check('ring', 'Show focus ring', true),
  ],
  async (target, values) => {
    const demo = await renderCheckTree(target, {
      keyboardCheckKey: values.key as 'space',
    });
    if (values.ring !== true)
      demo.tree.style.setProperty('--war-focus-ring-color', 'transparent');
    demo.addPanel('Announced states', () =>
      [...demo.tree.shadowRoot!.querySelectorAll<HTMLElement>('.row')]
        .filter((row) => row.getAttribute('aria-checked') !== 'false')
        .map((row) => `${row.dataset.key} ${row.getAttribute('aria-checked')}`)
        .join(', '),
    );
  },
  ' checkboxes',
);
