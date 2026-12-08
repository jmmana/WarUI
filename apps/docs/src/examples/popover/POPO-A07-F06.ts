import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F06',
  'Item-level semantics',
  'Each item reports its role, position and set size.',
  {
    attributes: [['pattern', 'listbox']],
    setup: ({ pop, log, button }) => {
      pop.items = ['Red', 'Green', 'Blue'].map((label) => ({
        id: label,
        label,
      }));
      button('Inspect', () => {
        for (const item of pop.shadowRoot?.querySelectorAll('[part="item"]') ??
          [])
          log(
            `${item.getAttribute('role')} ${item.textContent?.trim()} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')}`,
          );
      });
    },
    code: "pop.items = ['Red', 'Green', 'Blue'].map((label) => ({ id: label, label }));\nbutton('Inspect', () => {\n  for (const item of pop.shadowRoot?.querySelectorAll('[part=\"item\"]') ?? [])\n    log(`${item.getAttribute('role')} ${item.textContent?.trim()} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')}`);\n});",
  },
);
