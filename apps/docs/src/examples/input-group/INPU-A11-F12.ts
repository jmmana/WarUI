import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states with a diagnostics readout.',
  {
    attributes: [['label', 'Default']],
    setup: ({ g, log, button, group }) => {
      for (const [label, extra] of [
        ['Error', { status: 'error' }],
        ['Success', { status: 'success', 'status-icon': '' }],
        ['Disabled', { disabled: '' }],
        ['Read-only', { readonly: '' }],
      ] as const)
        group({ label, ...extra });
      button('diagnostics()', () => log(g.diagnostics()));
    },
    code: "for (const [label, extra] of [['Error', { status: 'error' }], ['Success', { status: 'success', 'status-icon': '' }], ['Disabled', { disabled: '' }], ['Read-only', { readonly: '' }]] as const) group({ label, ...extra });\nbutton('diagnostics()', () => log(g.diagnostics()));",
  },
);
