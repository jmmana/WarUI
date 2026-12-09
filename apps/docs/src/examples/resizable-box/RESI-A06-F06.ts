import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F06',
  'Visual frame variants (`variant="bordered" | "card" | "ghost"`)',
  'Supports `variant="bordered"` (clean framed border, default), `variant="card"` (elevated card surface with shadow/padding), and `variant="ghost"` (subtle/transparent frame ideal for embedded panes or',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const v of ['bordered', 'card', 'ghost'] as const)
        button(v, () => {
          s.variant = v;
          log('variant ' + v);
        });
    },
    code: "for (const v of ['bordered', 'card', 'ghost'] as const) button(v, () => { s.variant = v; log('variant ' + v); });",
  },
);
