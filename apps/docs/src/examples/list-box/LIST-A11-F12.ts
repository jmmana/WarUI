import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states, with timings.',
  {
    attributes: [['label', 'Reference']],
    setup: async ({ s, log, button, make }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      for (const state of WarListBox.referenceStates)
        make({ label: Object.keys(state).join(' + ') || 'default', ...state });
      button('diagnostics()', () => log(s.diagnostics()));
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nfor (const state of WarListBox.referenceStates) make({ label: Object.keys(state).join(' + ') || 'default', ...state });\nbutton('diagnostics()', () => log(s.diagnostics()));",
  },
);
