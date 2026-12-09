import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F06',
  'Item-level semantics',
  'Every entry has a menu role, its position and the set size.',
  {
    setup: async ({ d, log, button }) => {
      button('Inspect the entries', async () => {
        await d.show();
        for (const item of d.shadowRoot!.querySelectorAll('[part~="item"]'))
          log(
            `${item.getAttribute('role')} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')} ${item.textContent?.trim()}`,
          );
      });
    },
    code: "button('Inspect the entries', async () => {\n  await d.show();\n  for (const item of d.shadowRoot!.querySelectorAll('[part~=\"item\"]'))\n    log(`${item.getAttribute('role')} ${item.getAttribute('aria-posinset')}/${item.getAttribute('aria-setsize')} ${item.textContent?.trim()}`);\n});",
  },
);
