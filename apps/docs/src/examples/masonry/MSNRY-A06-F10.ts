import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F10',
  'Token documentation and inspection',
  'A development-time helper that lists all recognised tokens, their current computed values and which visual property they control, aiding designers and developers in theme authoring.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('inspectTokens()', () => log(s.inspectTokens()));
      button('After changing the radius', () => {
        s.style.setProperty('--war-masonry-item-radius', '20px');
        log(s.inspectTokens()['--war-masonry-item-radius']);
      });
    },
    code: "await s.updateComplete;\nbutton('inspectTokens()', () => log(s.inspectTokens()));\nbutton('After changing the radius', () => { s.style.setProperty('--war-masonry-item-radius', '20px'); log(s.inspectTokens()['--war-masonry-item-radius']); });",
  },
);
