import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F06',
  'State attributes for styling',
  'data-state follows fit and zoomed for styling.',
  {
    setup: async ({ s, log, button }) => {
      button('Zoom and read state', async () => {
        s.open();
        s.zoomTo(2);
        await s.updateComplete;
        log(s.shadowRoot!.querySelector('dialog')!.dataset['state']);
      });
      button('Fit', () => s.resetView());
    },
    code: "button('Zoom and read state', async () => { s.open(); s.zoomTo(2); await s.updateComplete; log(s.shadowRoot!.querySelector('dialog')!.dataset['state']); });\nbutton('Fit', () => s.resetView());",
  },
);
