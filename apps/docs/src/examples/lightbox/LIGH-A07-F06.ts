import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A07-F06',
  'Item-level semantics',
  'Each slide exposes its name and position in the set.',
  {
    setup: async ({ s, log, button }) => {
      button('Inspect', async () => {
        s.open(1);
        await s.updateComplete;
        const slide = s.shadowRoot!.querySelector('.slide')!;
        log(
          `${slide.getAttribute('aria-roledescription')}: ${slide.getAttribute('aria-label')} (${slide.getAttribute('aria-posinset')}/${slide.getAttribute('aria-setsize')})`,
        );
      });
    },
    code: "button('Inspect', async () => { s.open(1); await s.updateComplete; const slide = s.shadowRoot!.querySelector('.slide')!; log(`${slide.getAttribute('aria-roledescription')}: ${slide.getAttribute('aria-label')} (${slide.getAttribute('aria-posinset')}/${slide.getAttribute('aria-setsize')})`); });",
  },
);
