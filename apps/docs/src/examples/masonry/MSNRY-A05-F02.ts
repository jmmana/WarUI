import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F02',
  'Screen-reader item announcement',
  'Each item exposes an accessible name, role and optional description so that screen readers can identify and navigate the collection.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      (s.children[2] as HTMLElement).setAttribute(
        'aria-label',
        'Third card, featured',
      );
      button('Read what assistive technology gets', () =>
        log(s.getAccessibilitySnapshot().slice(0, 3)),
      );
      button('Role: article', () => {
        s.itemRole = 'article';
        s.layout();
        log(s.getAccessibilitySnapshot()[0]);
      });
    },
    code: "await s.updateComplete;\ns.layout();\n(s.children[2] as HTMLElement).setAttribute('aria-label', 'Third card, featured');\nbutton('Read what assistive technology gets', () => log(s.getAccessibilitySnapshot().slice(0, 3)));\nbutton('Role: article', () => { s.itemRole = 'article'; s.layout(); log(s.getAccessibilitySnapshot()[0]); });",
  },
);
