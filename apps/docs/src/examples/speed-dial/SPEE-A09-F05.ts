import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F05',
  'Deterministic testing hooks (data-war-* attributes & WarUITestMode)',
  'data-war attributes expose state to tests.',
  {
    setup: async ({ d, log, button }) => {
      button('Toggle and read', async () => {
        d.toggleDial();
        await d.updateComplete;
        log(
          `data-war-open=${d.dataset.warOpen} data-war-direction=${d.dataset.warDirection} data-war-color=${d.dataset.warColor} data-war-count=${d.dataset.warCount}`,
        );
      });
    },
    code: "button('Toggle and read', async () => { d.toggleDial(); await d.updateComplete; log(`data-war-open=${d.dataset.warOpen} data-war-direction=${d.dataset.warDirection} data-war-color=${d.dataset.warColor} data-war-count=${d.dataset.warCount}`); });",
  },
);
