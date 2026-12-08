import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F02',
  'Large data sets',
  '100,000 options are windowed and the view reports how many rows exist.',
  {
    attributes: [
      ['label', '100,000 rows'],
      ['virtual', true],
      ['item-height', '32'],
      ['visible-rows', '7'],
      ['show-count', true],
    ],
    setup: ({ s, log, button }) => {
      s.items = Array.from({ length: 100_000 }, (_, i) => `Item ${i + 1}`);
      button('Report', () =>
        log(
          `${s.diagnostics().nodes} rows rendered of ${s.diagnostics().items}`,
        ),
      );
    },
    code: "s.items = Array.from({ length: 100_000 }, (_, i) => `Item ${i + 1}`);\nbutton('Report', () => log(`${s.diagnostics().nodes} rows rendered of ${s.diagnostics().items}`));",
  },
);
