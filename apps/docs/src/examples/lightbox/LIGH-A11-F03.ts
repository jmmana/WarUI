import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F03',
  'Incremental updates and animation',
  'Updating one item patches it without rebuilding the viewer.',
  {
    setup: async ({ s, log, button }) => {
      button('Rename and compare nodes', async () => {
        s.open(0);
        await s.updateComplete;
        const before = s.shadowRoot!.querySelector('img.media');
        s.updateItem(0, { title: 'Renamed' });
        await s.updateComplete;
        log(
          `same image node: ${before === s.shadowRoot!.querySelector('img.media')}`,
        );
      });
      button('Pause slideshow', () => s.pause());
    },
    code: "button('Rename and compare nodes', async () => { s.open(0); await s.updateComplete; const before = s.shadowRoot!.querySelector('img.media'); s.updateItem(0, { title: 'Renamed' }); await s.updateComplete; log(`same image node: ${before === s.shadowRoot!.querySelector('img.media')}`); });\nbutton('Pause slideshow', () => s.pause());",
  },
);
