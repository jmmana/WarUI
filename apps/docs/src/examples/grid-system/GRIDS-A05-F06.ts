import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F06',
  'Item-level semantics',
  'Exposes each column with its own name, value, position and state, so users can move through them one at a time and hear where they are. Groups and levels are described.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Read item semantics', () =>
        log(
          [...s.children]
            .slice(0, 3)
            .map(
              (c) =>
                `${c.getAttribute('role')} ${c.getAttribute('aria-posinset')} of ${c.getAttribute('aria-setsize')}`,
            ),
        ),
      );
    },
    code: "button('Read item semantics', () => log([...s.children].slice(0, 3).map((c) => `${c.getAttribute('role')} ${c.getAttribute('aria-posinset')} of ${c.getAttribute('aria-setsize')}`)));",
  },
);
