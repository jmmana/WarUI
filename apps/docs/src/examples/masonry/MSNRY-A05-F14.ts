import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F14',
  'Testing hooks for accessibility verification',
  'Exposes stable test identifiers and a programmatic accessibility snapshot so that automated a11y tests can verify roles, names and focus order without relying on visual selectors.',
  {
    attributes: [['data-testid', 'masonry-demo']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.layout();
      button('getAccessibilitySnapshot()', () =>
        log(s.getAccessibilitySnapshot().slice(0, 2)),
      );
      button('Find by test id', () =>
        log(
          `found: ${document.querySelector('[data-testid=masonry-demo]') !== null}`,
        ),
      );
    },
    code: "await s.updateComplete;\ns.layout();\nbutton('getAccessibilitySnapshot()', () => log(s.getAccessibilitySnapshot().slice(0, 2)));\nbutton('Find by test id', () => log(`found: ${document.querySelector('[data-testid=masonry-demo]') !== null}`));",
  },
);
