import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F07',
  'Handle appearance styles (`handleStyle="line" | "grip" | "subtle"`)',
  'Allows choosing handle visual styling (`handleStyle="line" | "grip" | "subtle"`, default `"line"`) so developers can show a crisp edge bar, a tactile grip pill/dots, or a subtle edge that highlights o',
  {
    attributes: [['handles', 'all']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const h of ['line', 'grip', 'subtle'] as const)
        button(h, () => {
          s.handleStyle = h;
          log('handle style ' + h);
        });
    },
    code: "for (const h of ['line', 'grip', 'subtle'] as const) button(h, () => { s.handleStyle = h; log('handle style ' + h); });",
  },
);
