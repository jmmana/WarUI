import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F01',
  'Keyboard navigation through items',
  'Users can move focus among masonry items using arrow keys, Home, End and optional grid-like navigation that respects visual columns.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      s.layout();
      (s.children[0] as HTMLElement).focus();
      log(
        'Arrow keys move to the item next to the focused one, Home and End jump to the ends.',
      );
      s.addEventListener('focusin', (e) =>
        log('focus: ' + (e.target as HTMLElement).textContent),
      );
    },
    code: "await s.updateComplete;\ns.layout();\n(s.children[0] as HTMLElement).focus();\nlog('Arrow keys move to the item next to the focused one, Home and End jump to the ends.');\ns.addEventListener('focusin', (e) => log('focus: ' + (e.target as HTMLElement).textContent));",
  },
);
