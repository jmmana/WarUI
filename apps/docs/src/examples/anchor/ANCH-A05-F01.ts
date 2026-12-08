import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F01',
  'Role and accessible name',
  'The list is a navigation landmark with your name and description.',
  {
    setup: async ({ d, log, button }) => {
      d.setAttribute('aria-label', 'Chapter contents');
      d.setAttribute('aria-description', 'Five sections');
      d.requestUpdate();
      button('Read the landmark', async () => {
        await d.updateComplete;
        const nav = d.shadowRoot!.querySelector('nav')!;
        log(
          `${nav.getAttribute('aria-label')} · ${nav.getAttribute('aria-description')}`,
        );
      });
    },
    code: "d.setAttribute('aria-label', 'Chapter contents');\nd.setAttribute('aria-description', 'Five sections');\nd.requestUpdate();\nbutton('Read the landmark', async () => { await d.updateComplete; const nav = d.shadowRoot!.querySelector('nav')!; log(`${nav.getAttribute('aria-label')} · ${nav.getAttribute('aria-description')}`); });",
  },
);
