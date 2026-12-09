import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F10',
  'Locale-independent layout geometry & zero overflow stability',
  'Keeps `WarResizableBox` layout geometry and handle alignment stable across locales and translated labels without unintended overflow.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const l of ['en', 'ar', 'ja', 'de'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(`${l}: ${size(s)}`);
        });
    },
    code: "for (const l of ['en', 'ar', 'ja', 'de']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${size(s)}`); });",
  },
);
