import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F12',
  'Visual regression and diagnostics',
  'Reference states side by side, plus diagnostics.',
  {
    setup: ({ d, log, button, make }) => {
      for (const [name, items] of [
        ['empty', []],
        ['disabled', [{ id: 'usage', label: 'Disabled', disabled: true }]],
      ] as const) {
        const node = make({ label: name, style: 'order:3;inline-size:9rem' });
        node.items = items;
      }
      button('diagnostics()', () => log(d.diagnostics()));
    },
    code: "for (const [name, items] of [['empty', []], ['disabled', [{ id: 'usage', label: 'Disabled', disabled: true }]]] as const) {\n  const node = make({ label: name, style: 'order:3;inline-size:9rem' });\n  node.items = items;\n}\nbutton('diagnostics()', () => log(d.diagnostics()));",
  },
);
