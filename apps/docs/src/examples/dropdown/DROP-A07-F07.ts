import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F07',
  'Item state semantics',
  'Checked state, position and set size.',
  {
    attributes: [['multiple', true]],
    setup: ({ drop, log, button }) => {
      drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map(
        (label) => ({ id: label.toLowerCase(), label }),
      );
      button('Inspect', () => {
        for (const item of drop.shadowRoot!.querySelectorAll('[part~="item"]'))
          log(
            `${item.textContent?.trim()} checked=${item.getAttribute('aria-checked')} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')}`,
          );
      });
    },
    code: "drop.items = ['Apple', 'Banana', 'Cherry', 'Damson', 'Elderberry'].map((label) => ({ id: label.toLowerCase(), label }));\nbutton('Inspect', () => {\n  for (const item of drop.shadowRoot!.querySelectorAll('[part~=\"item\"]'))\n    log(`${item.textContent?.trim()} checked=${item.getAttribute('aria-checked')} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')}`);\n});",
  },
);
