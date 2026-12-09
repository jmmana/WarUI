import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F03',
  'Runtime `lang` and `dir` mutation reactivity',
  'Observes runtime mutations to `lang` and `dir` attributes on `<html>` or ancestor elements via `MutationObserver`, updating RTL directionality and localized handle labels immediately while preserving',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      button('dir=rtl', async () => {
        stage.setAttribute('dir', 'rtl');
        await s.updateComplete;
        log('direction ' + getComputedStyle(s).direction);
      });
      button('dir=ltr', async () => {
        stage.setAttribute('dir', 'ltr');
        await s.updateComplete;
        log('direction ' + getComputedStyle(s).direction);
      });
      button('lang=es', async () => {
        stage.setAttribute('lang', 'es');
        await s.updateComplete;
        log('lang es');
      });
    },
    code: "button('dir=rtl', async () => { stage.setAttribute('dir', 'rtl'); await s.updateComplete; log('direction ' + getComputedStyle(s).direction); });\nbutton('dir=ltr', async () => { stage.setAttribute('dir', 'ltr'); await s.updateComplete; log('direction ' + getComputedStyle(s).direction); });\nbutton('lang=es', async () => { stage.setAttribute('lang', 'es'); await s.updateComplete; log('lang es'); });",
  },
);
