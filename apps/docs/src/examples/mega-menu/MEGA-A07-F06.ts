import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A07-F06',
  'Item-level semantics',
  'Exposes each menu panel with its own name, value, position and state, so users can move through them one at a time and hear where they are. Groups and levels are described.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Read item semantics', () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.items .item')].map(
            (i) =>
              `${i.textContent?.trim()}: expanded=${i.getAttribute('aria-expanded')}`,
          ),
        ),
      );
    },
    code: "button('Read item semantics', () => log([...s.shadowRoot!.querySelectorAll('.items .item')].map((i) => `${i.textContent?.trim()}: expanded=${i.getAttribute('aria-expanded')}`)));",
  },
);
