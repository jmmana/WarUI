import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F05',
  'Deterministic testing hooks (data-war-* state attributes & WarUITestMode)',
  'data-war attributes expose state to tests.',
  {
    setup: async ({ d, log, button }) => {
      button('Read', async () => {
        await d.updateComplete;
        log(
          `open=${d.dataset.warOpen} disabled=${d.dataset.warDisabled} loading=${d.dataset.warLoading} mode=${d.dataset.warMode}`,
        );
      });
      button('Toggle loading', () => {
        d.busy = !d.busy;
      });
    },
    code: "button('Read', async () => { await d.updateComplete; log(`open=${d.dataset.warOpen} disabled=${d.dataset.warDisabled} loading=${d.dataset.warLoading} mode=${d.dataset.warMode}`); });\nbutton('Toggle loading', () => { d.busy = !d.busy; });",
  },
);
