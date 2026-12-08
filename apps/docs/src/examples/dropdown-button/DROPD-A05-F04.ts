import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F04',
  'Screen-reader announcements',
  'A polite live region announces the new choice.',
  {
    setup: ({ d, log }) => {
      d.selectable = true;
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
    code: "d.selectable = true;\nd.announce = 'polite';\nd.addEventListener('war-change', () => setTimeout(() => log(`announced: ${d.shadowRoot?.querySelector('[part=\"live\"]')?.textContent}`), 50));",
  },
);
