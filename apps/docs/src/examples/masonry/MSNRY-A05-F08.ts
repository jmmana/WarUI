import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F08',
  'Screen-reader virtualisation awareness',
  'When virtualisation is active, the component exposes the total item count and the current range so that screen readers can announce \u201citem 12 of 500\u201d correctly.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('Read position and set size', () =>
        log(
          s
            .getAccessibilitySnapshot()
            .slice(0, 3)
            .map((i) => `${i.position} of ${i.count}`),
        ),
      );
      button('Filter to news', () => {
        s.filter = 'news';
        s.layout();
        log(
          s
            .getAccessibilitySnapshot()
            .map((i) => `${i.position} of ${i.count}`),
        );
      });
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('Read position and set size', () => log(s.getAccessibilitySnapshot().slice(0, 3).map((i) => `${i.position} of ${i.count}`)));\nbutton('Filter to news', () => { s.filter = 'news'; s.layout(); log(s.getAccessibilitySnapshot().map((i) => `${i.position} of ${i.count}`)); });",
  },
);
