import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F04',
  'Screen-reader announcements',
  'announce="polite" says which section is now current.',
  {
    setup: ({ d, log }) => {
      d.announce = 'polite';
      d.addEventListener('war-change', () =>
        setTimeout(
          () =>
            log(
              `announced: ${d.shadowRoot?.querySelector('[part="live"]')?.textContent}`,
            ),
          50,
        ),
      );
    },
    code: "d.announce = 'polite';\nd.addEventListener('war-change', () => setTimeout(() => log(`announced: ${d.shadowRoot?.querySelector('[part=\"live\"]')?.textContent}`), 50));",
  },
);
