import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F09',
  'Data adapters',
  'Adapters convert between the model and the parts while the display stays.',
  {
    attributes: [['label', 'Money']],
    setup: ({ g, log, button }) => {
      const toModel = (v: Record<string, string>) => ({
        cents: Math.round(Number(v.value || 0) * 100),
      });
      const fromModel = (m: { cents: number }) => ({
        value: (m.cents / 100).toFixed(2),
      });
      button(
        'fromModel({cents: 1999})',
        () => (g.values = fromModel({ cents: 1999 })),
      );
      button('toModel()', () => log(toModel(g.values)));
    },
    code: "const toModel = (v: Record<string, string>) => ({ cents: Math.round(Number(v.value || 0) * 100) });\nconst fromModel = (m: { cents: number }) => ({ value: (m.cents / 100).toFixed(2) });\nbutton('fromModel({cents: 1999})', () => (g.values = fromModel({ cents: 1999 })));\nbutton('toModel()', () => log(toModel(g.values)));",
  },
);
