import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F12',
  'Print media carousel adaptation (@media print active-slide vs. contact-sheet grid)',
  'When printing, the track opens into a grid with every slide and no controls. data-print-preview shows it on screen.',
  {
    setup: ({ s, log, button }) => {
      button('Preview print layout', async () => {
        s.toggleAttribute('data-print-preview');
        await s.updateComplete;
        const track = s.shadowRoot!.querySelector('.track')!;
        log(`track display: ${getComputedStyle(track).display}`);
      });
      button('Print', () => window.print?.());
    },
    code: "button('Preview print layout', async () => { s.toggleAttribute('data-print-preview'); await s.updateComplete; const track = s.shadowRoot!.querySelector('.track')!; log(`track display: ${getComputedStyle(track).display}`); });\nbutton('Print', () => window.print?.());",
  },
);
