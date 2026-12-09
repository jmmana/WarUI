import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F08',
  'Localized accessible labels across locale updates',
  'Updates localized handle and component labels reactively when `locale` or `lang` changes so assistive technologies receive accurate labels in the active language.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const l of ['en', 'es', 'ar'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(
            `${l}: ${s.shadowRoot!.querySelector('[part=container]')!.getAttribute('aria-label')} / ${s.shadowRoot!.querySelector('.handle.e')!.getAttribute('aria-label')}`,
          );
        });
    },
    code: "for (const l of ['en', 'es', 'ar']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${s.shadowRoot!.querySelector('[part=container]')!.getAttribute('aria-label')} / ${s.shadowRoot!.querySelector('.handle.e')!.getAttribute('aria-label')}`); });",
  },
);
