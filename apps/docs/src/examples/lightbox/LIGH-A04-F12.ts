import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F12',
  'Zoom for video and embeds',
  'Embeds can zoom and pan like pictures, and the player can be locked while zoomed.',
  {
    attributes: [
      ['mode', 'dock'],
      ['zoom-media', true],
      ['lock-player', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        {
          type: 'iframe',
          src: URL.createObjectURL(
            new Blob(
              ['<h1>Zoomable embed</h1><p>Small print inside the frame.</p>'],
              { type: 'text/html' },
            ),
          ),
          alt: 'Embed',
        },
      ];
      button('zoomTo(2)', () => {
        s.open();
        s.zoomTo(2);
      });
    },
    code: "s.items = [{ type: 'iframe', src: URL.createObjectURL(new Blob(['<h1>Zoomable embed</h1><p>Small print inside the frame.</p>'], { type: 'text/html' })), alt: 'Embed' }];\nbutton('zoomTo(2)', () => { s.open(); s.zoomTo(2); });",
  },
);
