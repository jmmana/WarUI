import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F02',
  'Localized handle labels & size readouts (`locale`, `i18n`, `registerLocale()`) across 20+ languages',
  'Ships built-in localized labels for resize handles and reset/dimension strings across 20+ languages (`en`, `es`, `fr`, `de`, `pt`, `it`, `nl`, `pl`, `ru`, `uk`, `ar`, `he`, `ja`, `ko`, `zh-CN`, `zh-TW',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const l of ['en', 'es'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(
            `${l}: ${s.shadowRoot!.querySelector('.handle.se')!.getAttribute('aria-label')}`,
          );
        });
      button('Own label', async () => {
        s.messages = { resiBottomRight: 'SE corner' };
        await s.updateComplete;
        log(
          s
            .shadowRoot!.querySelector('.handle.se')!
            .getAttribute('aria-label')!,
        );
      });
    },
    code: "for (const l of ['en', 'es']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${s.shadowRoot!.querySelector('.handle.se')!.getAttribute('aria-label')}`); });\nbutton('Own label', async () => { s.messages = { resiBottomRight: 'SE corner' }; await s.updateComplete; log(s.shadowRoot!.querySelector('.handle.se')!.getAttribute('aria-label')!); });",
  },
);
