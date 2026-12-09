import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F07',
  'CJK, Indic & accented script typography safety in badges & labels',
  'Ensures size badges, custom labels, and slotted text inside `WarResizableBox` render with comfortable line-height and spacing across CJK (`ja`, `ko`, `zh`), Devanagari/Hindi (`hi`), Cyrillic, and acce',
  {
    attributes: [['show-size-badge', 'always']],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.replaceChildren(el('p', '日本語のテキスト、हिन्दी पाठ, café señor'));
      for (const l of ['ja', 'hi', 'fr'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(`${l}: ${s.format(2026)}`);
        });
    },
    code: "s.replaceChildren(el('p', '\u65e5\u672c\u8a9e\u306e\u30c6\u30ad\u30b9\u30c8\u3001\u0939\u093f\u0928\u094d\u0926\u0940 \u092a\u093e\u0920, caf\u00e9 se\u00f1or'));\nfor (const l of ['ja', 'hi', 'fr']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${s.format(2026)}`); });",
  },
);
