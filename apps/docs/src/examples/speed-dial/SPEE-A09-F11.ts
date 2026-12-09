import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F11',
  'Rapid open/close & action selection stress test',
  'A burst of opens, selects and closes leaves a consistent state.',
  {
    setup: async ({ d, log, button }) => {
      d.trackHistory = true;
      button('Stress 100 rounds', async () => {
        for (let i = 0; i < 100; i += 1) {
          d.openDial();
          await d.updateComplete;
          d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();
        }
        await d.updateComplete;
        log(
          `open: ${d.open}, history entries kept: ${d.getActionHistory().length}`,
        );
      });
    },
    code: "d.trackHistory = true;\nbutton('Stress 100 rounds', async () => {\n  for (let i = 0; i < 100; i += 1) {\n    d.openDial();\n    await d.updateComplete;\n    d.shadowRoot?.querySelector<HTMLElement>('[data-action]')?.click();\n  }\n  await d.updateComplete;\n  log(`open: ${d.open}, history entries kept: ${d.getActionHistory().length}`);\n});",
  },
);
