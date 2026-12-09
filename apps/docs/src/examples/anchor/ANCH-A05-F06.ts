import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F06',
  'Item-level semantics',
  'Links carry position, set size and aria-current.',
  {
    setup: ({ d, log, button }) => {
      button('Inspect', () => {
        for (const link of d.shadowRoot!.querySelectorAll('[part~="link"]'))
          log(
            `${link.textContent?.trim()} ${link.getAttribute('aria-posinset')}/${link.getAttribute('aria-setsize')} ${link.getAttribute('aria-current') ?? ''}`,
          );
      });
    },
    code: "button('Inspect', () => { for (const link of d.shadowRoot!.querySelectorAll('[part~=\"link\"]')) log(`${link.textContent?.trim()} ${link.getAttribute('aria-posinset')}/${link.getAttribute('aria-setsize')} ${link.getAttribute('aria-current') ?? ''}`); });",
  },
);
