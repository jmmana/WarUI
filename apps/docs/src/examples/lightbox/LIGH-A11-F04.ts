import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F04',
  'Memory and cleanup',
  'Removing the viewer releases timers, caches and the scroll lock.',
  {
    attributes: [
      ['mode', 'dock'],
      ['autoplay', true],
    ],
    setup: ({ s, doc, log, button }) => {
      button('Open', () => {
        s.open();
        setTimeout(() => log(s.diagnostics()), 100);
      });
      button('destroy()', () => {
        s.destroy();
        log({
          ...s.diagnostics(),
          overflow: doc.documentElement.style.overflow,
        });
      });
    },
    code: "button('Open', () => { s.open(); setTimeout(() => log(s.diagnostics()), 100); });\nbutton('destroy()', () => { s.destroy(); log({ ...s.diagnostics(), overflow: doc.documentElement.style.overflow }); });",
  },
);
