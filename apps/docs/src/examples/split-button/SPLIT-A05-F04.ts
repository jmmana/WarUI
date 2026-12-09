import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F04',
  'Screen-reader announcements for primary promotion, loading & status changes',
  'Promotion and loading are announced in a live region.',
  {
    setup: ({ d, log }) => {
      d.promoteOnSelect = true;
      d.loadingLabel = 'Saving…';
      d.announceTemplate = 'Default is now {label}';
      d.addEventListener('war-select', () =>
        setTimeout(
          () =>
            log(
              `announced: ${d.shadowRoot?.querySelector('[part="status"]')?.textContent}`,
            ),
          50,
        ),
      );
    },
    code: "d.promoteOnSelect = true;\nd.loadingLabel = 'Saving…';\nd.announceTemplate = 'Default is now {label}';\nd.addEventListener('war-select', () => setTimeout(() => log(`announced: ${d.shadowRoot?.querySelector('[part=\"status\"]')?.textContent}`), 50));",
  },
);
