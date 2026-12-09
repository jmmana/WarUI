import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F12',
  'Cross-Shadow DOM ARIA ID bridging (aria-labelledby / aria-describedby)',
  'labelledby and describedby read page text across the shadow boundary into the region name and description.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const head = el('h4', 'Summer destinations', {
        id: `h-${stage.className}`,
      });
      const note = el('p', 'Prices include flights.', {
        id: `d-${stage.className}`,
      });
      stage.append(head, note);
      s.removeAttribute('label');
      s.labelledby = head.id;
      s.describedby = note.id;
      button('Read the region', async () => {
        await s.updateComplete;
        const region = s.shadowRoot!.querySelector('section')!;
        log(
          `name "${region.getAttribute('aria-label')}", description "${region.getAttribute('aria-description')}"`,
        );
      });
    },
    code: "const head = el('h4', 'Summer destinations', { id: `h-${stage.className}` });\nconst note = el('p', 'Prices include flights.', { id: `d-${stage.className}` });\nstage.append(head, note);\ns.removeAttribute('label');\ns.labelledby = head.id;\ns.describedby = note.id;\nbutton('Read the region', async () => { await s.updateComplete; const region = s.shadowRoot!.querySelector('section')!; log(`name \"${region.getAttribute('aria-label')}\", description \"${region.getAttribute('aria-description')}\"`); });",
  },
);
