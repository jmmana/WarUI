import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F03',
  'Type-ahead to a link',
  'Jumps to the next link starting with the typed characters inside a panel, with a short reset delay and accent insensitive matching. It works in any language.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      for (const letter of ['d', 'a', 'f', 'k'])
        button(`Type "${letter}"`, async () => {
          await s.updateComplete;
          await key(s, '.panel .link', letter);
          log(`${letter}: ${focused(s)}`);
        });
    },
    code: "s.open('products');\nfor (const letter of ['d', 'a', 'f', 'k']) button(`Type \"${letter}\"`, async () => { await s.updateComplete; await key(s, '.panel .link', letter); log(`${letter}: ${focused(s)}`); });",
  },
);
